import { type NextRequest, NextResponse } from "next/server"
import { headers } from "next/headers"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { polar } from "@/lib/polar"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { syncSubscription } from "@/lib/billing"

/**
 * POST /api/billing/cancel           cancel at the end of the paid period
 * POST /api/billing/cancel {resume}  undo that before the period ends
 *
 * Access is not switched off here: the user keeps what they paid for, and the
 * subscription.canceled/revoked webhook ends it when the period is over.
 */
export async function POST(req: NextRequest) {
  if (!polar) {
    return NextResponse.json({ error: "Payments are not configured." }, { status: 503 })
  }

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 })
  }

  const body = (await req.json().catch(() => ({}))) as { resume?: unknown }
  const resume = body.resume === true

  const [dbUser] = await db
    .select({ polarSubscriptionId: userTable.polarSubscriptionId })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)

  if (!dbUser?.polarSubscriptionId) {
    return NextResponse.json({ error: "No active subscription found." }, { status: 400 })
  }

  try {
    const sub = await polar.subscriptions.update(dbUser.polarSubscriptionId, { cancel_at_period_end: !resume })
    await syncSubscription(sub.id)
    return NextResponse.json({ ok: true, cancelAtPeriodEnd: sub.cancel_at_period_end, periodEnd: sub.current_period_end })
  } catch (err) {
    console.error("[cancel] Polar error:", err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: "Could not update the subscription." }, { status: 500 })
  }
}
