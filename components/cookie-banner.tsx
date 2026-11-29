"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { X } from "lucide-react"

const STORAGE_KEY = "mf_cookie_consent"

type ConsentValue = "accepted" | "declined" | null

export function CookieBanner() {
  const [consent, setConsent] = useState<ConsentValue>("accepted") // start hidden to avoid flash
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as ConsentValue | null
    setConsent(stored)
    setMounted(true)
  }, [])

  function accept() {
    localStorage.setItem(STORAGE_KEY, "accepted")
    setConsent("accepted")
  }

  function decline() {
    localStorage.setItem(STORAGE_KEY, "declined")
    setConsent("declined")
  }

  // Don't render during SSR or if the user already made a choice
  if (!mounted || consent !== null) return null

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 z-[100] mx-auto max-w-xl rounded-2xl border border-border bg-surface-raised p-5 shadow-2xl sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-sm leading-relaxed text-ink-secondary">
          We use analytics cookies to understand how visitors use this site.{" "}
          <Link href="/privacy" className="text-brand underline underline-offset-2 hover:text-brand/80">
            Privacy Policy
          </Link>
          .
        </p>
        <button
          type="button"
          onClick={decline}
          aria-label="Dismiss cookie banner"
          className="mt-0.5 shrink-0 rounded-md p-1 text-ink-muted transition-colors hover:text-ink-primary"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={accept}
          className="flex-1 rounded-lg bg-ink-emphasis px-4 py-2.5 font-mono text-sm font-semibold text-background transition-colors hover:bg-ink-primary"
        >
          Accept all
        </button>
        <button
          type="button"
          onClick={decline}
          className="flex-1 rounded-lg border border-border bg-surface px-4 py-2.5 font-mono text-sm font-semibold text-ink-primary transition-colors hover:border-brand/40 hover:text-ink-emphasis"
        >
          Decline
        </button>
      </div>
    </div>
  )
}
