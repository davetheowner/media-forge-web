"use client"

import { useState } from "react"

/** Opens the Polar customer portal: invoices, payment method, plan changes. */
export function ManageBilling() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function open() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" })
      const data = await res.json()
      if (!res.ok || !data.url) {
        setError(data.error ?? "Could not open billing.")
        return
      }
      window.location.href = data.url
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1 text-right">
      <button
        type="button"
        onClick={open}
        disabled={loading}
        className="font-mono text-xs text-ink-muted underline underline-offset-2 transition-colors hover:text-brand disabled:opacity-50"
      >
        {loading ? "Opening..." : "Manage billing"}
      </button>
      {error && (
        <span role="alert" className="font-mono text-xs text-brand">
          {error}
        </span>
      )}
    </div>
  )
}
