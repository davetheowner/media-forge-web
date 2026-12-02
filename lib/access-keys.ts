import "server-only"
import { randomBytes, randomUUID } from "node:crypto"
import { and, eq, gt, isNull, or, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { accessKey, user as userTable } from "@/lib/db/schema"
import { getPlan, type PlanId } from "@/lib/plans"

// No 0/O, 1/I/L: keys get read out and typed by hand.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"

/** MF-XXXX-XXXX-XXXX: 12 random characters, about 59 bits. */
export function generateCode(): string {
  const bytes = randomBytes(12)
  let out = ""
  for (let i = 0; i < 12; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length]
    if (i === 3 || i === 7) out += "-"
  }
  return `MF-${out}`
}

/** Accepts any case, spaces and missing dashes: "mf xxxx xxxx xxxx" works too. */
export function normalizeCode(raw: string): string | null {
  const chars = raw.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^MF/, "")
  if (chars.length !== 12 || [...chars].some((c) => !ALPHABET.includes(c))) return null
  return `MF-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8)}`
}

/** A paid plan that has not run out. Accounts whose plan expired stop holding a seat. */
export const activeSubscription = and(
  eq(userTable.hasSubscription, true),
  or(isNull(userTable.planExpiresAt), gt(userTable.planExpiresAt, sql`now()`)),
)

/** Keys that still hold a seat: neither redeemed nor revoked. */
export const unusedKey = and(isNull(accessKey.redeemedAt), isNull(accessKey.revokedAt))

export async function createKeys(input: {
  count: number
  plan: PlanId
  months: number
  note: string | null
  createdBy: string
}): Promise<string[]> {
  const rows = Array.from({ length: input.count }, () => ({
    id: randomUUID(),
    code: generateCode(),
    plan: input.plan,
    months: input.months,
    note: input.note,
    createdBy: input.createdBy,
    createdAt: new Date(),
  }))
  await db.insert(accessKey).values(rows)
  return rows.map((r) => r.code)
}

export type RedeemResult =
  | { ok: true; plan: PlanId; expiresAt: Date | null }
  | { ok: false; error: string }

/**
 * Redeems a key for a user: the key is claimed and the plan switched on in one
 * transaction, so a key can never be used twice.
 */
export async function redeemKey(userId: string, rawCode: string): Promise<RedeemResult> {
  const code = normalizeCode(rawCode)
  if (!code) return { ok: false, error: "That doesn't look like a Media Forge key (MF-XXXX-XXXX-XXXX)." }

  return db.transaction(async (tx) => {
    const [account] = await tx
      .select({ id: userTable.id, active: sql<boolean>`${activeSubscription}` })
      .from(userTable)
      .where(eq(userTable.id, userId))
      .for("update")
      .limit(1)
    if (!account) return { ok: false as const, error: "Account not found." }
    if (account.active) {
      return { ok: false as const, error: "You already have an active plan. Keep the key for someone else." }
    }

    const now = new Date()
    const [key] = await tx
      .update(accessKey)
      .set({ redeemedBy: userId, redeemedAt: now })
      .where(and(eq(accessKey.code, code), unusedKey))
      .returning({ plan: accessKey.plan, months: accessKey.months })
    if (!key) return { ok: false as const, error: "This key is invalid or has already been used." }

    const plan = getPlan(key.plan)
    if (!plan) throw new Error(`access key ${code} has unknown plan ${key.plan}`)

    let expiresAt: Date | null = null
    if (key.months > 0) {
      expiresAt = new Date(now)
      expiresAt.setMonth(expiresAt.getMonth() + key.months)
    }
    await tx
      .update(userTable)
      .set({ hasSubscription: true, subscriptionPlan: plan.id, planExpiresAt: expiresAt, updatedAt: now })
      .where(eq(userTable.id, userId))

    return { ok: true as const, plan: plan.id, expiresAt }
  })
}
