import { desc } from "drizzle-orm"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { KpiCards } from "@/components/admin/kpi-cards"
import { UsersTable, type AdminUserRow } from "@/components/admin/users-table"

export const dynamic = "force-dynamic"

const PRICE_PER_SUB = 49.99

export default async function AdminDashboardPage() {
  const rows = await db
    .select({
      id: userTable.id,
      leadId: userTable.leadId,
      name: userTable.name,
      username: userTable.username,
      email: userTable.email,
      role: userTable.role,
      hasSubscription: userTable.hasSubscription,
      subscriptionPlan: userTable.subscriptionPlan,
      stripeCustomerId: userTable.stripeCustomerId,
      polarCustomerId: userTable.polarCustomerId,
      createdAt: userTable.createdAt,
      lastActiveAt: userTable.lastActiveAt,
    })
    .from(userTable)
    .orderBy(desc(userTable.createdAt))

  const totalUsers = rows.length
  const activeSubscriptions = rows.filter((r) => r.hasSubscription).length
  const estimatedIncome = activeSubscriptions * PRICE_PER_SUB
  // Refund proxy: users who previously paid (have a billing customer) but no longer hold an active subscription.
  const refunds = rows.filter((r) => !r.hasSubscription && (r.stripeCustomerId || r.polarCustomerId)).length

  const users: AdminUserRow[] = rows.map((r) => ({
    id: r.id,
    leadId: r.leadId,
    name: r.name,
    username: r.username,
    email: r.email,
    role: r.role,
    hasSubscription: r.hasSubscription,
    subscriptionPlan: r.subscriptionPlan,
    createdAt: (r.createdAt instanceof Date ? r.createdAt : new Date(r.createdAt)).toISOString(),
    lastActiveAt: r.lastActiveAt ? (r.lastActiveAt instanceof Date ? r.lastActiveAt : new Date(r.lastActiveAt)).toISOString() : null,
  }))

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-display text-4xl font-semibold text-ink-emphasis">Dashboard</h1>
        <p className="mt-2 font-mono text-sm text-ink-secondary">Overview of your user base and revenue metrics</p>
      </div>

      <KpiCards
        activeSubscriptions={activeSubscriptions}
        totalUsers={totalUsers}
        estimatedIncome={estimatedIncome}
        refunds={refunds}
      />

      <UsersTable users={users} />
    </div>
  )
}
