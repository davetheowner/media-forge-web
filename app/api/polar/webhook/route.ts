import { type NextRequest, NextResponse } from "next/server"
import { webhooks } from "@polar-sh/sdk/2026-10"
import { polar } from "@/lib/polar"
import { syncSubscription } from "@/lib/billing"

const webhookSecret = process.env.POLAR_WEBHOOK_SECRET

/**
 * Polar webhook (Polar dashboard -> Settings -> Webhooks), format Raw. Subscribe to:
 *   subscription.created, subscription.active, subscription.updated,
 *   subscription.canceled, subscription.uncanceled, subscription.revoked, order.paid
 * Every event re-reads the subscription from Polar and stores its current state.
 */
export async function POST(req: NextRequest) {
  if (!polar || !webhookSecret) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 })
  }

  const body = await req.text()
  let event: webhooks.WebhookPayload
  try {
    event = await webhooks.validateEvent(
      body,
      {
        "webhook-id": req.headers.get("webhook-id") ?? "",
        "webhook-timestamp": req.headers.get("webhook-timestamp") ?? "",
        "webhook-signature": req.headers.get("webhook-signature") ?? "",
      },
      webhookSecret,
    )
  } catch (err) {
    if (err instanceof webhooks.PolarWebhookVerificationError) {
      return NextResponse.json({ error: "Invalid signature." }, { status: 403 })
    }
    if (err instanceof webhooks.PolarWebhookUnknownTypeError) {
      return NextResponse.json({ received: true, ignored: true }, { status: 202 })
    }
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 })
  }

  let subscriptionId: string | null = null
  if (event.type.startsWith("subscription.")) {
    subscriptionId = (event.data as { id: string }).id
  } else if (event.type === "order.paid") {
    subscriptionId = (event.data as { subscription_id?: string | null }).subscription_id ?? null
  }

  if (subscriptionId) {
    try {
      await syncSubscription(subscriptionId)
    } catch (err) {
      console.error("[polar webhook] sync failed:", err instanceof Error ? err.message : String(err))
      // Non-2xx makes Polar retry the delivery.
      return NextResponse.json({ error: "Sync failed." }, { status: 500 })
    }
  }

  return NextResponse.json({ received: true })
}
