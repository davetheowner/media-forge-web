import "server-only"
import type Stripe from "stripe"
import { eq } from "drizzle-orm"
import { stripe } from "@/lib/stripe"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"

/** Paid access lasts until the period Stripe billed for ends, plus a short grace for late webhooks. */
const GRACE_MS = 2 * 24 * 60 * 60 * 1000

/** Statuses that still grant access (past_due: Stripe is retrying the card). */
const ACTIVE_STATUSES: Stripe.Subscription.Status[] = ["active", "trialing", "past_due"]

/** End of the current billing period. Newer API versions keep it on the subscription item. */
function periodEnd(sub: Stripe.Subscription): Date | null {
  const seconds =
    sub.items?.data?.[0]?.current_period_end ??
    (sub as unknown as { current_period_end?: number }).current_period_end
  return seconds ? new Date(seconds * 1000) : null
}

/** Subscription id on an invoice, for both the old and the new (parent) invoice shape. */
export function invoiceSubscriptionId(invoice: Stripe.Invoice): string | null {
  const fromParent = invoice.parent?.subscription_details?.subscription
  const legacy = (invoice as unknown as { subscription?: string | { id: string } | null }).subscription
  const value = fromParent ?? legacy
  if (!value) return null
  return typeof value === "string" ? value : value.id
}

/**
 * Makes the user row match the subscription as Stripe sees it right now. The site and
 * the desktop server share this row: the server's login/validate reads hasSubscription,
 * subscriptionPlan and planExpiresAt, so no separate desktop sync is needed.
 *
 * Always re-fetches the subscription, so out-of-order or stale webhook payloads can't
 * roll the state back.
 */
export async function syncSubscription(subscriptionId: string): Promise<void> {
  if (!stripe) return
  const sub = await stripe.subscriptions.retrieve(subscriptionId)
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id

  const userId = sub.metadata?.userId
  const [dbUser] = userId
    ? await db.select().from(userTable).where(eq(userTable.id, userId)).limit(1)
    : await db.select().from(userTable).where(eq(userTable.stripeCustomerId, customerId)).limit(1)
  if (!dbUser) {
    console.warn("[billing] no user for subscription", { subscriptionId, customerId })
    return
  }

  // An old, ended subscription must not switch off a newer one.
  if (dbUser.stripeSubscriptionId && dbUser.stripeSubscriptionId !== sub.id && !ACTIVE_STATUSES.includes(sub.status)) {
    return
  }

  const end = periodEnd(sub)
  if (ACTIVE_STATUSES.includes(sub.status)) {
    await db
      .update(userTable)
      .set({
        hasSubscription: true,
        subscriptionPlan: sub.metadata?.planId ?? dbUser.subscriptionPlan,
        stripeSubscriptionId: sub.id,
        stripeCustomerId: customerId,
        planExpiresAt: end ? new Date(end.getTime() + GRACE_MS) : null,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, dbUser.id))
  } else if (sub.status === "incomplete") {
    // First payment not confirmed yet (e.g. 3-D Secure): grant nothing until invoice.paid.
    await db
      .update(userTable)
      .set({ stripeSubscriptionId: sub.id, stripeCustomerId: customerId, updatedAt: new Date() })
      .where(eq(userTable.id, dbUser.id))
  } else {
    // canceled, unpaid, incomplete_expired, paused
    await db
      .update(userTable)
      .set({
        hasSubscription: false,
        subscriptionPlan: "free",
        stripeSubscriptionId: null,
        planExpiresAt: null,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, dbUser.id))
  }
  console.info("[billing] synced", { userId: dbUser.id, subscriptionId: sub.id, status: sub.status })
}
