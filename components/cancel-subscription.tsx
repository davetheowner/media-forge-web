"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AlertTriangle, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Props {
  planName: string
  /** Set when the subscription is already cancelling: shows the end date and Resume. */
  cancelsOn?: string | null
}

export function CancelSubscription({ planName, cancelsOn }: Props) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const router = useRouter()

  async function handleResume() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/billing/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume: true }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.")
        return
      }
      router.refresh()
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  async function handleCancel() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/billing/cancel", { method: "POST" })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.")
        return
      }
      setDone(true)
      setTimeout(() => {
        setOpen(false)
        router.refresh()
      }, 2000)
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (cancelsOn) {
    return (
      <div className="flex flex-col items-end gap-1 text-right">
        <span className="font-mono text-xs text-ink-secondary">Cancels on {cancelsOn}</span>
        <button
          type="button"
          onClick={handleResume}
          disabled={loading}
          className="font-mono text-xs text-brand underline underline-offset-2 transition-colors hover:text-brand/80 disabled:opacity-50"
        >
          {loading ? "Resuming..." : "Resume subscription"}
        </button>
        {error && (
          <span role="alert" className="font-mono text-xs text-brand">
            {error}
          </span>
        )}
      </div>
    )
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="font-mono text-xs text-ink-muted underline underline-offset-2 transition-colors hover:text-brand"
      >
        Cancel subscription
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => !loading && setOpen(false)}
            aria-hidden="true"
          />

          {/* Dialog */}
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            className="relative z-10 w-full max-w-md rounded-2xl border border-line bg-surface-raised p-6 shadow-2xl"
          >
            {/* Close */}
            <button
              type="button"
              onClick={() => setOpen(false)}
              disabled={loading}
              aria-label="Close dialog"
              className="absolute right-4 top-4 rounded-md p-1 text-ink-muted transition-colors hover:text-ink-primary disabled:opacity-40"
            >
              <X className="size-4" />
            </button>

            {done ? (
              <div className="py-4 text-center">
                <p className="font-display text-xl font-semibold text-ink-emphasis">Subscription cancelled</p>
                <p className="mt-2 font-mono text-sm text-ink-secondary">
                  You&apos;ll keep access until the end of your current billing period.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10">
                    <AlertTriangle className="size-5 text-brand" />
                  </span>
                  <div>
                    <h2 id="cancel-dialog-title" className="font-display text-lg font-semibold text-ink-emphasis">
                      Cancel {planName} subscription?
                    </h2>
                    <p className="mt-1.5 font-mono text-sm leading-relaxed text-ink-secondary">
                      Your plan will remain active until the end of the current billing period. After that, your account
                      will revert to Free and you will lose access to all paid features and the community.
                    </p>
                  </div>
                </div>

                {error && (
                  <p role="alert" className="mt-4 font-mono text-sm text-brand">
                    {error}
                  </p>
                )}

                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                    disabled={loading}
                    className="h-11 border-border font-mono text-sm text-ink-primary"
                  >
                    Keep subscription
                  </Button>
                  <Button
                    type="button"
                    onClick={handleCancel}
                    disabled={loading}
                    className="h-11 bg-brand px-5 font-mono text-sm font-semibold text-brand-foreground hover:bg-brand/90"
                  >
                    {loading ? "Cancelling..." : "Yes, cancel"}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
