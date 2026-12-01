import "server-only"
import { eq } from "drizzle-orm"
import { polar, planForProduct } from "@/lib/polar"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"

/** Paid access lasts until the period Polar billed for ends, plus a short grace for late webhooks. */
const GRACE_MS = 2 * 24 * 60 * 60 * 1000

/**
 * Statuses that still grant access. A subscription cancelled "at period end" stays
 * active until the period is over; past_due means Polar is retrying the payment.
 */
const ACTIVE_STATUSES = ["active", "trialing", "past_due"]

/**
 * Makes the user row match the subscription as Polar sees it right now. The site and
 * the desktop server share this row: the server's login/validate reads hasSubscription,
 * subscriptionPlan and planExpiresAt, so no separate desktop sync is needed.
 *
 * Always re-fetches the subscription, so out-of-order or stale webhook payloads can't
 * roll the state back.
 */
export async function syncSubscription(subscriptionId: string): Promise<void> {
  if (!polar) return
  const sub = await polar.subscriptions.get(subscriptionId)

  // Checkouts are created with external_customer_id = our user id.
  const userId = sub.customer?.external_id || (typeof sub.metadata?.userId === "string" ? sub.metadata.userId : null)
  const [dbUser] = userId
    ? await db.select().from(userTable).where(eq(userTable.id, userId)).limit(1)
    : await db.select().from(userTable).where(eq(userTable.polarCustomerId, sub.customer_id)).limit(1)
  if (!dbUser) {
    console.warn("[billing] no user for subscription", { subscriptionId, customerId: sub.customer_id })
    return
  }

  const active = ACTIVE_STATUSES.includes(sub.status)

  // An old, ended subscription must not switch off a newer one.
  if (dbUser.polarSubscriptionId && dbUser.polarSubscriptionId !== sub.id && !active) {
    return
  }

  if (active) {
    const end = sub.current_period_end ? new Date(sub.current_period_end) : null
    const planId = planForProduct(sub.product_id)
    if (!planId) console.warn("[billing] product is not mapped to a plan", { productId: sub.product_id })
    await db
      .update(userTable)
      .set({
        hasSubscription: true,
        subscriptionPlan: planId ?? dbUser.subscriptionPlan,
        polarSubscriptionId: sub.id,
        polarCustomerId: sub.customer_id,
        planExpiresAt: end ? new Date(end.getTime() + GRACE_MS) : null,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, dbUser.id))
  } else if (sub.status === "incomplete") {
    // First payment not confirmed yet: grant nothing until it is.
    await db
      .update(userTable)
      .set({ polarSubscriptionId: sub.id, polarCustomerId: sub.customer_id, updatedAt: new Date() })
      .where(eq(userTable.id, dbUser.id))
  } else {
    // canceled (period over or revoked), unpaid, incomplete_expired, paused, trial_ended
    await db
      .update(userTable)
      .set({
        hasSubscription: false,
        subscriptionPlan: "free",
        polarSubscriptionId: null,
        polarCustomerId: sub.customer_id,
        planExpiresAt: null,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, dbUser.id))
  }
  console.info("[billing] synced", { userId: dbUser.id, subscriptionId: sub.id, status: sub.status })
}
