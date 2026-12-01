import { type NextRequest, NextResponse } from "next/server"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { stripe } from "@/lib/stripe"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { syncSubscription } from "@/lib/billing"

/**
 * POST /api/stripe/cancel           cancel at the end of the paid period
 * POST /api/stripe/cancel {resume}  undo that before the period ends
 *
 * Access is not switched off here: the user keeps what they paid for, and
 * customer.subscription.deleted ends it when the period is over.
 */
export async function POST(req: NextRequest) {
  if (!stripe) {
    return NextResponse.json({ error: "Payments are not configured." }, { status: 503 })
  }

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 })
  }

  const body = (await req.json().catch(() => ({}))) as { resume?: unknown }
  const resume = body.resume === true

  const [dbUser] = await db
    .select({ stripeSubscriptionId: userTable.stripeSubscriptionId })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)

  if (!dbUser?.stripeSubscriptionId) {
    return NextResponse.json({ error: "No active subscription found." }, { status: 400 })
  }

  try {
    const sub = await stripe.subscriptions.update(dbUser.stripeSubscriptionId, {
      cancel_at_period_end: !resume,
    })
    await syncSubscription(sub.id)
    const end = sub.items?.data?.[0]?.current_period_end
    return NextResponse.json({ ok: true, cancelAtPeriodEnd: sub.cancel_at_period_end, periodEnd: end ?? null })
  } catch (err) {
    console.error("[cancel] Stripe error:", err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: "Could not update the subscription." }, { status: 500 })
  }
}
