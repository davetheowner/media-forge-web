import { type NextRequest, NextResponse } from "next/server"
import type Stripe from "stripe"
import { stripe } from "@/lib/stripe"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { mfActivateSubscription, mfDeactivateSubscription, type MfPlan } from "@/lib/mediaforge"

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

export async function POST(req: NextRequest) {
  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 })
  }

  const body = await req.text()
  const signature = req.headers.get("stripe-signature")
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 })
  }

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    console.log("[v0] Webhook signature verification failed:", err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 })
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.userId
        const planId = session.metadata?.planId ?? "pro"
        if (!userId) break

        await db
          .update(userTable)
          .set({
            hasSubscription: true,
            subscriptionPlan: planId,
            stripeSubscriptionId: session.subscription as string,
            stripeCustomerId: session.customer as string,
          })
          .where(eq(userTable.id, userId))

        // Sync subscription activation to the Media Forge desktop server.
        const [dbUser] = await db.select().from(userTable).where(eq(userTable.id, userId)).limit(1)
        const mfLogin = dbUser?.username ?? dbUser?.email ?? ""
        await mfActivateSubscription({ username: mfLogin, plan: planId as MfPlan, months: 1 })
        break
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription
        const userId = subscription.metadata?.userId
        const [dbUser] = userId
          ? await db.select().from(userTable).where(eq(userTable.id, userId)).limit(1)
          : await db.select().from(userTable).where(eq(userTable.stripeCustomerId, subscription.customer as string)).limit(1)

        if (!dbUser) break

        await db
          .update(userTable)
          .set({
            hasSubscription: false,
            subscriptionPlan: "free",
            stripeSubscriptionId: null,
          })
          .where(eq(userTable.id, dbUser.id))

        // Sync subscription deactivation to the Media Forge desktop server.
        const mfLogin = dbUser.username ?? dbUser.email ?? ""
        await mfDeactivateSubscription(mfLogin)
        break
      }

      default:
        break
    }
  } catch (err) {
    console.log("[v0] Webhook handler error:", err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: "Handler error." }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
