import { type NextRequest, NextResponse } from "next/server"
import { headers } from "next/headers"
import { eq, sql } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { polar, productIdFor, siteOrigin } from "@/lib/polar"
import { getPlan } from "@/lib/plans"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { getSeats } from "@/lib/seats"
import { activeSubscription } from "@/lib/access-keys"

/** POST /api/billing/checkout {planId} -> {url} of a Polar checkout for the signed-in user. */
export async function POST(req: NextRequest) {
  if (!polar) {
    return NextResponse.json({ error: "Payments are not configured." }, { status: 503 })
  }

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "You must be signed in to subscribe." }, { status: 401 })
  }

  const { planId } = await req.json().catch(() => ({ planId: null }))
  const plan = getPlan(planId)
  const productId = plan ? productIdFor(plan.id) : undefined
  if (!plan || !productId) {
    return NextResponse.json({ error: "Invalid plan." }, { status: 400 })
  }

  const [dbUser] = await db
    .select({
      polarSubscriptionId: userTable.polarSubscriptionId,
      holdsSeat: sql<boolean>`${activeSubscription}`,
    })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)

  try {
    // One subscription per account: a second checkout would bill the user twice.
    if (dbUser?.polarSubscriptionId) {
      const existing = await polar.subscriptions.get(dbUser.polarSubscriptionId).catch(() => null)
      if (existing && ["active", "trialing", "past_due", "incomplete"].includes(existing.status)) {
        return NextResponse.json(
          {
            error: existing.cancel_at_period_end
              ? "Your subscription is set to cancel. Resume it from your profile instead of subscribing again."
              : "You already have a subscription. Change your plan from Manage billing on your profile.",
          },
          { status: 409 },
        )
      }
    }

    // Paid seats are limited (lib/seats.ts); unredeemed keys hold theirs. An account
    // that already holds a seat (an access key plan) can still move to a paid plan.
    const seats = await getSeats()
    if (seats.left <= 0 && !dbUser?.holdsSeat) {
      return NextResponse.json(
        { error: `All ${seats.limit} seats are taken right now.` },
        { status: 409 },
      )
    }

    const origin = siteOrigin(new URL(req.url).origin)
    const checkout = await polar.checkouts.create({
      products: [productId],
      external_customer_id: session.user.id,
      customer_email: session.user.email,
      customer_name: session.user.name,
      metadata: { userId: session.user.id, planId: plan.id },
      success_url: `${origin}/profile?checkout=success&checkout_id={CHECKOUT_ID}`,
      return_url: `${origin}/#pricing`,
    })

    return NextResponse.json({ url: checkout.url })
  } catch (err) {
    console.error("[checkout] Polar error:", err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: "Could not start checkout." }, { status: 500 })
  }
}
