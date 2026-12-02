import "server-only"
import { count } from "drizzle-orm"
import { db } from "@/lib/db"
import { accessKey, user as userTable } from "@/lib/db/schema"
import { activeSubscription, unusedKey } from "@/lib/access-keys"

/** Paid seats on the platform. Checkout closes once they are all taken. */
export const SEAT_LIMIT = 1000

export type Seats = { taken: number; limit: number; left: number }

/**
 * Taken = accounts with a running paid plan + access keys not yet redeemed.
 * A key holds its seat until someone redeems it, then that account holds it.
 */
export async function getSeats(): Promise<Seats> {
  const [[paid], [keys]] = await Promise.all([
    db.select({ n: count() }).from(userTable).where(activeSubscription),
    db.select({ n: count() }).from(accessKey).where(unusedKey),
  ])
  const taken = Math.min(SEAT_LIMIT, Number(paid?.n ?? 0) + Number(keys?.n ?? 0))
  return { taken, limit: SEAT_LIMIT, left: SEAT_LIMIT - taken }
}
