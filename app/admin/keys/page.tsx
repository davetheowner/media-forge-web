import { desc, eq } from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"
import { db } from "@/lib/db"
import { accessKey, user as userTable } from "@/lib/db/schema"
import { getSeats } from "@/lib/seats"
import { KeysPanel, type AdminKeyRow } from "@/components/admin/keys-panel"

export const dynamic = "force-dynamic"

export default async function AdminKeysPage() {
  const redeemer = alias(userTable, "redeemer")
  const [rows, seats] = await Promise.all([
    db
      .select({
        id: accessKey.id,
        code: accessKey.code,
        plan: accessKey.plan,
        months: accessKey.months,
        note: accessKey.note,
        createdAt: accessKey.createdAt,
        redeemedAt: accessKey.redeemedAt,
        revokedAt: accessKey.revokedAt,
        redeemedBy: redeemer.username,
        redeemedEmail: redeemer.email,
      })
      .from(accessKey)
      .leftJoin(redeemer, eq(redeemer.id, accessKey.redeemedBy))
      .orderBy(desc(accessKey.createdAt)),
    getSeats(),
  ])

  const keys: AdminKeyRow[] = rows.map((r) => ({
    id: r.id,
    code: r.code,
    plan: r.plan,
    months: r.months,
    note: r.note,
    createdAt: r.createdAt.toISOString(),
    redeemedAt: r.redeemedAt ? r.redeemedAt.toISOString() : null,
    revokedAt: r.revokedAt ? r.revokedAt.toISOString() : null,
    redeemedBy: r.redeemedBy ?? r.redeemedEmail ?? null,
  }))

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-display text-4xl font-semibold text-ink-emphasis">Access keys</h1>
        <p className="mt-2 font-mono text-sm text-ink-secondary">
          Each unused key holds a paid seat. Seats taken: {seats.taken} / {seats.limit}
        </p>
      </div>
      <KeysPanel keys={keys} seatsLeft={seats.left} />
    </div>
  )
}
