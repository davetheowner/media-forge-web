"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Check, Copy, Loader2 } from "lucide-react"
import { generateKeys, revokeKey } from "@/app/admin/keys/actions"

export interface AdminKeyRow {
  id: string
  code: string
  plan: string
  months: number
  note: string | null
  createdAt: string
  redeemedAt: string | null
  revokedAt: string | null
  redeemedBy: string | null
}

const PLANS = [
  { id: "lite", label: "Lite" },
  { id: "pro", label: "Pro" },
  { id: "max", label: "Max" },
]
const DURATIONS = [
  { months: 1, label: "1 month" },
  { months: 3, label: "3 months" },
  { months: 6, label: "6 months" },
  { months: 12, label: "12 months" },
  { months: 0, label: "No expiry" },
]
type Filter = "unused" | "redeemed" | "revoked" | "all"

const field =
  "rounded-lg border border-border bg-background px-3 py-2.5 font-mono text-sm text-ink-emphasis outline-none focus:border-brand"

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

function durationLabel(months: number): string {
  return months === 0 ? "no expiry" : months === 1 ? "1 month" : `${months} months`
}

function redeemLink(code: string): string {
  return `${window.location.origin}/redeem?code=${encodeURIComponent(code)}`
}

function CopyButton({ text, label }: { text: () => string; label: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text())
        setDone(true)
        setTimeout(() => setDone(false), 1500)
      }}
      className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-secondary transition-colors hover:text-ink-emphasis"
    >
      {done ? <Check className="size-3.5 text-emerald-400" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      {done ? "Copied" : label}
    </button>
  )
}

export function KeysPanel({ keys, seatsLeft }: { keys: AdminKeyRow[]; seatsLeft: number }) {
  const router = useRouter()
  const [count, setCount] = useState(1)
  const [plan, setPlan] = useState("lite")
  const [months, setMonths] = useState(1)
  const [note, setNote] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fresh, setFresh] = useState<string[]>([])
  const [filter, setFilter] = useState<Filter>("unused")

  const status = (k: AdminKeyRow) => (k.revokedAt ? "revoked" : k.redeemedAt ? "redeemed" : "unused")
  const counts = useMemo(() => {
    const c = { unused: 0, redeemed: 0, revoked: 0, all: keys.length }
    for (const k of keys) c[status(k)]++
    return c
  }, [keys])
  const shown = filter === "all" ? keys : keys.filter((k) => status(k) === filter)

  async function onGenerate(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const res = await generateKeys({ count, plan, months, note })
    setBusy(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setFresh(res.codes)
    setNote("")
    router.refresh()
  }

  async function onRevoke(k: AdminKeyRow) {
    if (!confirm(`Revoke ${k.code}? It stops working and frees its seat.`)) return
    const res = await revokeKey(k.id)
    if (!res.ok) alert(res.error)
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="font-display text-xl font-semibold text-ink-emphasis">Generate keys</h2>
        <form onSubmit={onGenerate} className="mt-4 flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-xs text-ink-muted">How many</span>
            <input
              type="number"
              min={1}
              max={Math.max(1, Math.min(200, seatsLeft))}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className={`${field} w-24`}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-xs text-ink-muted">Plan</span>
            <select value={plan} onChange={(e) => setPlan(e.target.value)} className={field}>
              {PLANS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-xs text-ink-muted">Duration</span>
            <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className={field}>
              {DURATIONS.map((d) => (
                <option key={d.months} value={d.months}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex min-w-48 flex-1 flex-col gap-1.5">
            <span className="font-mono text-xs text-ink-muted">Note (who it's for)</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} className={field} />
          </label>
          <button
            type="submit"
            disabled={busy || seatsLeft <= 0}
            className="inline-flex h-[42px] items-center gap-2 rounded-lg bg-brand px-5 font-mono text-sm font-medium text-brand-foreground transition-colors hover:bg-brand/90 disabled:opacity-50"
          >
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            Generate
          </button>
        </form>
        {error && (
          <p role="alert" className="mt-3 font-mono text-sm text-brand">
            {error}
          </p>
        )}
        {fresh.length > 0 && (
          <div className="mt-5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs text-ink-muted">{fresh.length} new {fresh.length === 1 ? "key" : "keys"}</p>
              <div className="flex gap-4">
                <CopyButton text={() => fresh.join("\n")} label="Copy keys" />
                <CopyButton text={() => fresh.map(redeemLink).join("\n")} label="Copy links" />
              </div>
            </div>
            <textarea
              readOnly
              value={fresh.join("\n")}
              rows={Math.min(8, fresh.length)}
              className={`${field} mt-2 w-full resize-y`}
            />
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-surface">
        <div className="flex flex-wrap items-center gap-4 border-b border-border p-6">
          <h2 className="font-display text-xl font-semibold text-ink-emphasis">Keys</h2>
          <div className="flex gap-1">
            {(["unused", "redeemed", "revoked", "all"] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs capitalize transition-colors ${
                  filter === f ? "bg-brand/15 text-brand" : "text-ink-secondary hover:text-ink-emphasis"
                }`}
              >
                {f} {counts[f]}
              </button>
            ))}
          </div>
          {filter === "unused" && counts.unused > 0 && (
            <div className="ml-auto flex gap-4">
              <CopyButton text={() => shown.map((k) => k.code).join("\n")} label="Copy all" />
              <CopyButton text={() => shown.map((k) => redeemLink(k.code)).join("\n")} label="Copy all links" />
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead>
              <tr className="border-b border-border">
                {["Key", "Plan", "Note", "Created", "Status", ""].map((h, i) => (
                  <th key={i} className="px-6 py-3 text-left font-mono text-xs uppercase tracking-wider text-ink-muted">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((k) => (
                <tr key={k.id} className="border-b border-border/60">
                  <td className="px-6 py-3 font-mono text-sm text-ink-emphasis">{k.code}</td>
                  <td className="px-6 py-3 font-mono text-sm text-ink-secondary">
                    {k.plan.charAt(0).toUpperCase() + k.plan.slice(1)} · {durationLabel(k.months)}
                  </td>
                  <td className="max-w-56 truncate px-6 py-3 font-mono text-sm text-ink-secondary">{k.note ?? "—"}</td>
                  <td className="px-6 py-3 font-mono text-sm text-ink-secondary">{formatDate(k.createdAt)}</td>
                  <td className="px-6 py-3 font-mono text-xs text-ink-secondary">
                    {k.revokedAt
                      ? `Revoked ${formatDate(k.revokedAt)}`
                      : k.redeemedAt
                        ? `${k.redeemedBy ? `@${k.redeemedBy}` : "Redeemed"} · ${formatDate(k.redeemedAt)}`
                        : "Unused"}
                  </td>
                  <td className="px-6 py-3 text-right">
                    {!k.redeemedAt && !k.revokedAt && (
                      <div className="flex justify-end gap-4">
                        <CopyButton text={() => redeemLink(k.code)} label="Link" />
                        <button
                          type="button"
                          onClick={() => onRevoke(k)}
                          className="font-mono text-xs text-ink-muted transition-colors hover:text-brand"
                        >
                          Revoke
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center font-mono text-sm text-ink-muted">
                    No keys here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
