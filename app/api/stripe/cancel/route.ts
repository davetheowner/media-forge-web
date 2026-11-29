import { type NextRequest, NextResponse } from "next/server"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { stripe } from "@/lib/stripe"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { mfDeactivateSubscription } from "@/lib/mediaforge"

export async function POST(req: NextRequest) {
  if (!stripe) {
    return NextResponse.json({ error: "Payments are not configured." }, { status: 503 })
  }

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 })
  }

  const [dbUser] = await db
    .select()
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)

  if (!dbUser?.stripeSubscriptionId) {
    return NextResponse.json({ error: "No active subscription found." }, { status: 400 })
  }

  try {
    // Cancel at period end — user keeps access until the billing period expires.
    await stripe.subscriptions.update(dbUser.stripeSubscriptionId, {
      cancel_at_period_end: true,
    })

    // Mark locally as pending cancellation (keep hasSubscription true until webhook fires)
    await db
      .update(userTable)
      .set({ subscriptionPlan: dbUser.subscriptionPlan })
      .where(eq(userTable.id, session.user.id))

    // Best-effort: sync deactivation to MF server immediately
    const mfLogin = dbUser.username ?? dbUser.email ?? ""
    await mfDeactivateSubscription(mfLogin).catch(() => {})

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("[cancel] Stripe error:", err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: "Could not cancel subscription." }, { status: 500 })
  }
}
