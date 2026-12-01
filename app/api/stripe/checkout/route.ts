import { type NextRequest, NextResponse } from "next/server"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { stripe } from "@/lib/stripe"
import { getPlan } from "@/lib/plans"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

export async function POST(req: NextRequest) {
  if (!stripe) {
    return NextResponse.json({ error: "Payments are not configured." }, { status: 503 })
  }

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "You must be signed in to subscribe." }, { status: 401 })
  }

  const { planId } = await req.json().catch(() => ({ planId: null }))
  const plan = getPlan(planId)
  if (!plan) {
    return NextResponse.json({ error: "Invalid plan." }, { status: 400 })
  }

  const origin = req.headers.get("origin") ?? new URL(req.url).origin

  try {
    // Reuse an existing Stripe customer or create one for this user.
    const [dbUser] = await db
      .select({ stripeCustomerId: userTable.stripeCustomerId, stripeSubscriptionId: userTable.stripeSubscriptionId })
      .from(userTable)
      .where(eq(userTable.id, session.user.id))
      .limit(1)

    // One subscription per account: a second checkout would bill the user twice.
    if (dbUser?.stripeSubscriptionId) {
      const existing = await stripe.subscriptions.retrieve(dbUser.stripeSubscriptionId).catch(() => null)
      if (existing && ["active", "trialing", "past_due", "incomplete"].includes(existing.status)) {
        return NextResponse.json(
          {
            error: existing.cancel_at_period_end
              ? "Your subscription is set to cancel. Resume it from your profile instead of subscribing again."
              : "You already have an active subscription.",
          },
          { status: 409 },
        )
      }
    }

    let customerId = dbUser?.stripeCustomerId ?? undefined
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: session.user.email,
        name: session.user.name,
        metadata: { userId: session.user.id },
      })
      customerId = customer.id
      await db.update(userTable).set({ stripeCustomerId: customerId }).where(eq(userTable.id, session.user.id))
    }

    const checkout = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            recurring: { interval: "month" },
            unit_amount: plan.priceInCents,
            product_data: {
              name: `Media Forge ${plan.name}`,
              description: plan.tagline,
            },
          },
        },
      ],
      metadata: { userId: session.user.id, planId: plan.id },
      subscription_data: {
        metadata: { userId: session.user.id, planId: plan.id },
      },
      success_url: `${origin}/profile?checkout=success`,
      cancel_url: `${origin}/#pricing`,
    })

    return NextResponse.json({ url: checkout.url })
  } catch (err) {
    console.log("[v0] Stripe checkout error:", err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: "Could not start checkout." }, { status: 500 })
  }
}
