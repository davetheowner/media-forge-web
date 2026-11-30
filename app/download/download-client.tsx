"use client"

import { useState } from "react"
import { BorderBeam } from "border-beam"
import Link from "next/link"
import { Download, ShieldCheck, Monitor, CheckCircle2, ArrowLeft, Loader2 } from "lucide-react"
import { BrandMark } from "@/components/brand-logo"

export function DownloadClient({ userName }: { userName: string }) {
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false)
  const [status, setStatus] = useState<"idle" | "loading" | "started">("idle")
  const [error, setError] = useState<string | null>(null)

  const canDownload = acceptedTerms && acceptedPrivacy
  const confirmed = status === "started"

  // Asks the server for a 5-minute signed link to the installer, then starts the download.
  async function handleDownload() {
    if (!canDownload || status === "loading") return
    setError(null)
    setStatus("loading")
    try {
      const res = await fetch("/api/download", { method: "POST" })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.url) throw new Error(data.error || "Could not start the download.")
      window.location.href = data.url
      setStatus("started")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start the download.")
      setStatus("idle")
    }
  }

  return (
    <div className="w-full max-w-lg">
      <Link
        href="/"
        className="mb-8 flex items-center gap-2 text-sm text-ink-muted transition-colors hover:text-ink-primary"
      >
        <ArrowLeft className="size-4" />
        Back to home
      </Link>

      <div className="rounded-2xl border border-border bg-surface p-8 shadow-2xl">
        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          <BrandMark size={52} />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink-emphasis">Media Forge</h1>
            <p className="mt-0.5 font-mono text-sm text-ink-muted">Desktop application · v1.2</p>
          </div>
        </div>

        {!confirmed ? (
          <>
            <p className="mb-6 text-sm leading-relaxed text-ink-secondary">
              Hi <span className="font-semibold text-ink-emphasis">{userName}</span> — before you download, please
              review and accept our policies below.
            </p>

            {/* Policy checkboxes */}
            <div className="flex flex-col gap-3">
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface-raised p-4 transition-colors hover:border-brand/40">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 size-4 shrink-0 accent-brand"
                />
                <span className="text-sm text-ink-secondary">
                  I have read and agree to the{" "}
                  <Link href="/terms" className="font-medium text-brand underline-offset-2 hover:underline">
                    Terms of Service
                  </Link>
                  , including the acceptable use policy for automated social media tooling.
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface-raised p-4 transition-colors hover:border-brand/40">
                <input
                  type="checkbox"
                  checked={acceptedPrivacy}
                  onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                  className="mt-0.5 size-4 shrink-0 accent-brand"
                />
                <span className="text-sm text-ink-secondary">
                  I have read and agree to the{" "}
                  <Link href="/privacy" className="font-medium text-brand underline-offset-2 hover:underline">
                    Privacy Policy
                  </Link>
                  , including how we handle account credentials and proxy data.
                </span>
              </label>
            </div>

            {/* Download button: glows once both checkboxes unlock it (border-beam, libraries.dev) */}
            <BorderBeam size="pulse-inner" colorVariant="sunset" theme="dark" active={canDownload} className="mt-6">
            <button
              onClick={handleDownload}
              disabled={!canDownload || status === "loading"}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-brand px-6 py-4 text-base font-bold text-background transition-opacity disabled:cursor-not-allowed disabled:opacity-40 enabled:hover:opacity-90"
            >
              {status === "loading" ? <Loader2 className="size-5 animate-spin" /> : <Download className="size-5" />}
              {status === "loading" ? "Preparing download…" : "Download Media Forge"}
            </button>
            </BorderBeam>

            <p className="mt-4 text-center font-mono text-xs text-ink-muted">
              Windows 10 / 11 (64-bit) &nbsp;·&nbsp; ~625 MB
            </p>

            {error && (
              <p className="mt-3 text-center text-sm text-brand" role="alert">
                {error}
              </p>
            )}

            {/* Trust signals */}
            <div className="mt-6 flex items-center justify-center gap-6 border-t border-border pt-6">
              <span className="flex items-center gap-1.5 text-xs text-ink-muted">
                <ShieldCheck className="size-3.5 text-brand" />
                No admin rights needed
              </span>
              <span className="flex items-center gap-1.5 text-xs text-ink-muted">
                <Monitor className="size-3.5 text-brand" />
                Auto-updates
              </span>
            </div>
          </>
        ) : (
          /* Download started */
          <div className="flex flex-col items-center py-6 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-brand/15">
              <CheckCircle2 className="size-8 text-brand" />
            </span>
            <h2 className="mt-5 text-xl font-bold text-ink-emphasis">Your download has started</h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-secondary">
              Run <span className="font-mono text-ink-primary">MediaForge_Setup.exe</span>, then sign in with this
              account. If Windows shows &ldquo;Windows protected your PC&rdquo;, click <em>More info</em> &rarr;{" "}
              <em>Run anyway</em>.
            </p>
            <div className="mt-6 flex w-full flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setStatus("idle")
                  void handleDownload()
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface-raised px-6 py-3 text-sm font-semibold text-ink-primary transition-colors hover:border-brand/40"
              >
                <Download className="size-4" />
                Download didn&apos;t start? Try again
              </button>
              <Link
                href="/community"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand/40 bg-brand/10 px-6 py-3 text-sm font-semibold text-brand transition-colors hover:bg-brand/15"
              >
                Join the community
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
