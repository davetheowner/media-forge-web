import "server-only"
import { count, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"

/** Paid seats on the platform. Checkout closes once they are all taken. */
export const SEAT_LIMIT = 1000

/**
 * Seats held for access keys that were handed out but not redeemed yet.
 * 112 taken at launch = the paid accounts already in the database + these keys.
 * When a key holder's account is activated it counts as a paid account, so lower
 * this by one per redeemed key (Vercel env SEATS_RESERVED, then redeploy).
 */
export const RESERVED_SEATS = Math.max(0, Number(process.env.SEATS_RESERVED ?? 108) || 0)

export type Seats = { taken: number; limit: number; left: number }

export async function getSeats(): Promise<Seats> {
  const [row] = await db.select({ paid: count() }).from(userTable).where(eq(userTable.hasSubscription, true))
  const taken = Math.min(SEAT_LIMIT, Number(row?.paid ?? 0) + RESERVED_SEATS)
  return { taken, limit: SEAT_LIMIT, left: SEAT_LIMIT - taken }
}
