import { type NextRequest, NextResponse } from "next/server"
import type Stripe from "stripe"
import { stripe } from "@/lib/stripe"
import { invoiceSubscriptionId, syncSubscription } from "@/lib/billing"

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

/**
 * Stripe webhook. Subscribe the endpoint (Stripe Dashboard -> Developers -> Webhooks) to:
 *   checkout.session.completed      first payment
 *   invoice.paid                    every renewal: extends access to the new period end
 *   customer.subscription.updated   plan/status changes, cancel at period end, failed renewals
 *   customer.subscription.deleted   subscription ended
 * Every event re-reads the subscription from Stripe and stores its current state.
 */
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
    console.log("[stripe] webhook signature verification failed:", err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 })
  }

  let subscriptionId: string | null = null
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session
      const sub = session.subscription
      subscriptionId = typeof sub === "string" ? sub : (sub?.id ?? null)
      break
    }
    case "invoice.paid":
      subscriptionId = invoiceSubscriptionId(event.data.object as Stripe.Invoice)
      break
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      subscriptionId = (event.data.object as Stripe.Subscription).id
      break
    default:
      break
  }

  if (subscriptionId) {
    try {
      await syncSubscription(subscriptionId)
    } catch (err) {
      // 500 makes Stripe retry the event later.
      console.log("[stripe] webhook handler error:", err instanceof Error ? err.message : String(err))
      return NextResponse.json({ error: "Handler error." }, { status: 500 })
    }
  }

  return NextResponse.json({ received: true })
}
