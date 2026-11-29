"use client"

import { useState } from "react"
import { BorderBeam } from "border-beam"
import Link from "next/link"
import { Download, ShieldCheck, FileText, CheckCircle2, ArrowLeft } from "lucide-react"
import { BrandMark } from "@/components/brand-logo"

export function DownloadClient({ userName }: { userName: string }) {
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  const canDownload = acceptedTerms && acceptedPrivacy

  function handleDownload() {
    if (!canDownload) return
    setConfirmed(true)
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
            <p className="mt-0.5 font-mono text-sm text-ink-muted">Desktop application · v1.0</p>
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
              disabled={!canDownload}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-brand px-6 py-4 text-base font-bold text-background transition-opacity disabled:cursor-not-allowed disabled:opacity-40 enabled:hover:opacity-90"
            >
              <Download className="size-5" />
              Download Media Forge
            </button>
            </BorderBeam>

            <p className="mt-4 text-center font-mono text-xs text-ink-muted">
              Windows · macOS · Linux &nbsp;·&nbsp; ~120 MB
            </p>

            {/* Trust signals */}
            <div className="mt-6 flex items-center justify-center gap-6 border-t border-border pt-6">
              <span className="flex items-center gap-1.5 text-xs text-ink-muted">
                <ShieldCheck className="size-3.5 text-brand" />
                Signed binary
              </span>
              <span className="flex items-center gap-1.5 text-xs text-ink-muted">
                <FileText className="size-3.5 text-brand" />
                No data collection
              </span>
            </div>
          </>
        ) : (
          /* Coming-soon confirmation state */
          <div className="flex flex-col items-center py-6 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-brand/15">
              <CheckCircle2 className="size-8 text-brand" />
            </span>
            <h2 className="mt-5 text-xl font-bold text-ink-emphasis">You&apos;re on the list!</h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-secondary">
              Media Forge is coming soon. We&apos;ll email you the moment the download is live — no action needed.
            </p>
            <div className="mt-6 flex flex-col gap-2 w-full">
              <Link
                href="/#pricing"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface-raised px-6 py-3 text-sm font-semibold text-ink-primary transition-colors hover:border-brand/40"
              >
                View plans
              </Link>
              <Link
                href="/community"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand/40 bg-brand/10 px-6 py-3 text-sm font-semibold text-brand transition-colors hover:bg-brand/15"
              >
                Join the community while you wait
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
