"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Pencil, Search } from "lucide-react"
import { EditUserModal } from "@/components/admin/edit-user-modal"

export interface AdminUserRow {
  id: string
  leadId: number | null
  name: string
  username: string | null
  email: string
  role: string
  hasSubscription: boolean
  subscriptionPlan: string
  createdAt: string
  lastActiveAt: string | null
}

const OWNER_EMAIL = "zentelandrei1@gmail.com"

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

function formatRelative(iso: string | null): string {
  if (!iso) return "Never"
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "Just now"
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function UsersTable({ users }: { users: AdminUserRow[] }) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [editing, setEditing] = useState<AdminUserRow | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.username ?? "").toLowerCase().includes(q) ||
        (u.leadId?.toString() ?? "").includes(q),
    )
  }, [users, query])

  return (
    <section className="rounded-xl border border-border bg-surface">
      <div className="flex flex-col gap-4 border-b border-border p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-emphasis">Users</h2>
          <p className="mt-1 font-mono text-xs text-ink-secondary">{users.length} total users</p>
        </div>
        <div className="relative sm:w-80">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, username, lead ID…"
            className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-4 font-mono text-sm text-ink-emphasis placeholder:text-ink-muted outline-none focus:border-brand"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px]">
          <thead>
            <tr className="border-b border-border">
              {["Lead ID", "Name", "Username", "Email", "Registered", "Status", "Last active", ""].map((h, i) => (
                <th
                  key={i}
                  className="px-6 py-3 text-left font-mono text-xs uppercase tracking-wider text-ink-muted"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-b border-border/60 transition-colors hover:bg-surface-raised">
                <td className="px-6 py-4 font-mono text-sm text-ink-secondary">{u.leadId ?? "—"}</td>
                <td className="px-6 py-4">
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-ink-emphasis">{u.name}</span>
                    {u.role && u.role !== "user" && (
                      <span className="rounded-md border border-brand/40 bg-brand/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-brand">
                        {u.role}
                      </span>
                    )}
                  </span>
                </td>
                <td className="px-6 py-4 font-mono text-sm text-ink-secondary">{u.username ? `@${u.username}` : "—"}</td>
                <td className="px-6 py-4 font-mono text-sm text-ink-secondary">{u.email}</td>
                <td className="px-6 py-4 font-mono text-sm text-ink-secondary">{formatDate(u.createdAt)}</td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    <span
                      className={`inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider ${
                        u.hasSubscription ? "text-emerald-400" : "text-ink-muted"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${u.hasSubscription ? "bg-emerald-400" : "bg-ink-muted"}`}
                      />
                      {u.hasSubscription ? "Active" : "Inactive"}
                    </span>
                    {u.subscriptionPlan && u.subscriptionPlan !== "free" && (
                      <span className="inline-flex w-fit rounded-md border border-brand/30 bg-brand/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-brand">
                        {u.subscriptionPlan}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 font-mono text-sm text-ink-secondary">{formatRelative(u.lastActiveAt)}</td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => setEditing(u)}
                    className="rounded-md p-2 text-ink-secondary transition-colors hover:bg-surface hover:text-ink-emphasis"
                    aria-label={`Edit ${u.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center font-mono text-sm text-ink-muted">
                  No users match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <EditUserModal
          user={editing}
          isOwnerRow={editing.role === "owner" || editing.email === OWNER_EMAIL}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            router.refresh()
          }}
        />
      )}
    </section>
  )
}
