"use client"

import type React from "react"
import { useState } from "react"
import { X, Eye, EyeOff, Save, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { updateUser, deleteUser } from "@/app/admin/actions"
import type { AdminUserRow } from "@/components/admin/users-table"

export function EditUserModal({
  user,
  isOwnerRow,
  onClose,
  onSaved,
}: {
  user: AdminUserRow
  isOwnerRow: boolean
  onClose: () => void
  onSaved: () => void
}) {
  const [name, setName] = useState(user.name ?? "")
  const [email, setEmail] = useState(user.email ?? "")
  const [username, setUsername] = useState(user.username ?? "")
  const [role, setRole] = useState(user.role ?? "user")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [subscriptionPlan, setSubscriptionPlan] = useState(user.subscriptionPlan ?? "free")
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (password && password.length < 8) {
      setError("Password must be at least 8 characters.")
      return
    }
    setSaving(true)
    const res = await updateUser({
      id: user.id,
      name,
      email,
      username,
      role,
      newPassword: password || undefined,
      subscriptionPlan,
    })
    setSaving(false)
    if (!res.ok) {
      setError(res.error ?? "Could not save changes.")
      return
    }
    onSaved()
  }

  async function handleDelete() {
    setError(null)
    setDeleting(true)
    const res = await deleteUser(user.id)
    setDeleting(false)
    if (!res.ok) {
      setError(res.error ?? "Could not delete user.")
      setConfirmDelete(false)
      return
    }
    onSaved()
  }

  const labelClass = "font-mono text-xs uppercase tracking-wider text-ink-secondary"
  const inputClass =
    "w-full rounded-lg border border-border bg-surface px-4 py-3 font-mono text-sm text-ink-emphasis placeholder:text-ink-muted outline-none transition-colors focus:border-brand"

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-user-title"
        className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface-raised p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 id="edit-user-title" className="font-display text-xl font-semibold text-ink-emphasis">
              Edit User Profile
            </h2>
            <p className="mt-1 font-mono text-xs text-ink-muted">ID: {user.id.slice(0, 10)}…</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-ink-secondary transition-colors hover:bg-surface hover:text-ink-emphasis"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-6 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <p className={labelClass}>Lead ID</p>
            <div className="flex items-center gap-3 rounded-lg border border-border bg-surface/50 px-4 py-3">
              <span className="font-mono text-sm font-semibold text-ink-emphasis">
                {user.leadId ?? "—"}
              </span>
              <span className="font-mono text-xs text-ink-muted">(assigned at registration — cannot be changed)</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="name" className={labelClass}>
              Profile name
            </label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="email" className={labelClass}>
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="username" className={labelClass}>
              Username
            </label>
            <div className="flex items-center rounded-lg border border-border bg-surface pl-4 focus-within:border-brand">
              <span className="font-mono text-sm text-ink-muted">@</span>
              <input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-transparent px-2 py-3 font-mono text-sm text-ink-emphasis outline-none placeholder:text-ink-muted"
                placeholder="username"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="role" className={labelClass}>
              Community role
            </label>
            {isOwnerRow ? (
              <p className="rounded-lg border border-border bg-surface px-4 py-3 font-mono text-sm text-ink-muted">
                Owner
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: "user", label: "Member" },
                  { value: "mentor", label: "Mentor" },
                  { value: "moderator", label: "Moderator" },
                  { value: "admin", label: "Admin" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRole(opt.value)}
                    className={`rounded-lg border px-3 py-2.5 font-mono text-sm transition-colors ${
                      role === opt.value
                        ? "border-brand/40 bg-brand/10 text-brand"
                        : "border-border bg-surface text-ink-secondary hover:text-ink-emphasis"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className={labelClass}>
              New password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank to keep current"
                className={inputClass + " pr-11"}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted transition-colors hover:text-ink-emphasis"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className={labelClass}>Subscription plan</p>
            <div className="grid grid-cols-5 gap-1.5">
              {(["free", "lite", "pro", "max", "unlimited"] as const).map((plan) => {
                const active = subscriptionPlan === plan
                const color =
                  plan === "free"
                    ? active ? "border-border bg-surface text-ink-emphasis" : "border-border bg-surface text-ink-secondary hover:text-ink-emphasis"
                    : active
                    ? "border-brand/40 bg-brand/15 text-brand"
                    : "border-border bg-surface text-ink-secondary hover:text-ink-emphasis"
                return (
                  <button
                    key={plan}
                    type="button"
                    onClick={() => setSubscriptionPlan(plan)}
                    className={`rounded-lg border px-2 py-2.5 font-mono text-xs capitalize transition-colors ${color}`}
                  >
                    {plan}
                  </button>
                )
              })}
            </div>
            <p className="font-mono text-xs text-ink-muted">
              {subscriptionPlan === "free"
                ? "No active subscription"
                : `Active — ${subscriptionPlan} plan will be synced to the MF server`}
            </p>
          </div>

          {error && (
            <p role="alert" className="font-mono text-sm text-brand">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            {!isOwnerRow ? (
              confirmDelete ? (
                <Button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  variant="destructive"
                  className="gap-2 font-mono text-sm"
                >
                  <Trash2 className="h-4 w-4" />
                  {deleting ? "Deleting…" : "Confirm delete"}
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  variant="ghost"
                  className="gap-2 font-mono text-sm text-brand hover:bg-brand/10 hover:text-brand"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              )
            ) : (
              <span className="font-mono text-xs text-ink-muted">Owner account</span>
            )}

            <div className="flex items-center gap-3">
              <Button
                type="button"
                onClick={onClose}
                variant="outline"
                className="border-border font-mono text-sm text-ink-primary"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="gap-2 bg-brand font-mono text-sm text-brand-foreground hover:bg-brand/90"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
