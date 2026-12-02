"use server"

import { revalidatePath } from "next/cache"
import { and, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { accessKey } from "@/lib/db/schema"
import { getAdminUser } from "@/lib/admin"
import { createKeys, unusedKey } from "@/lib/access-keys"
import { getPlan } from "@/lib/plans"
import { getSeats } from "@/lib/seats"

const MAX_PER_BATCH = 200
const ALLOWED_MONTHS = [0, 1, 3, 6, 12]

export async function generateKeys(input: {
  count: number
  plan: string
  months: number
  note: string
}): Promise<{ ok: true; codes: string[] } | { ok: false; error: string }> {
  const admin = await getAdminUser()
  if (!admin) return { ok: false, error: "Not authorized." }

  const count = Math.floor(Number(input.count))
  if (!Number.isFinite(count) || count < 1 || count > MAX_PER_BATCH) {
    return { ok: false, error: `Generate between 1 and ${MAX_PER_BATCH} keys at a time.` }
  }
  const plan = getPlan(input.plan)
  if (!plan) return { ok: false, error: "Choose a plan." }
  if (!ALLOWED_MONTHS.includes(input.months)) return { ok: false, error: "Choose a duration." }

  // Every new key holds a seat, so keys can't oversell the platform either.
  const seats = await getSeats()
  if (count > seats.left) {
    return { ok: false, error: `Only ${seats.left} of ${seats.limit} seats are left.` }
  }

  const note = input.note.trim().slice(0, 200) || null
  try {
    const codes = await createKeys({ count, plan: plan.id, months: input.months, note, createdBy: admin.id })
    revalidatePath("/admin/keys")
    revalidatePath("/")
    return { ok: true, codes }
  } catch (err) {
    console.error("[keys] generate failed:", err instanceof Error ? err.message : String(err))
    return { ok: false, error: "Could not create the keys." }
  }
}

/** Revoking frees the seat. Redeemed keys can't be revoked: the plan is the account's now. */
export async function revokeKey(id: string): Promise<{ ok: boolean; error?: string }> {
  const admin = await getAdminUser()
  if (!admin) return { ok: false, error: "Not authorized." }

  const [row] = await db
    .update(accessKey)
    .set({ revokedAt: new Date() })
    .where(and(eq(accessKey.id, id), unusedKey))
    .returning({ id: accessKey.id })
  if (!row) return { ok: false, error: "This key was already used or revoked." }

  revalidatePath("/admin/keys")
  revalidatePath("/")
  return { ok: true }
}
