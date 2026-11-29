"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { CheckCircle2, Mail, Loader2 } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function VerifyEmailClient() {
  const params = useSearchParams()
  const status = params.get("status")
  const verified = status === "success"

  const [email, setEmail] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleResend(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSending(true)
    try {
      await authClient.sendVerificationEmail({
        email,
        callbackURL: "/verify-email?status=success",
      })
      setSent(true)
    } catch {
      setError("Could not resend. Check the address and try again.")
    } finally {
      setSending(false)
    }
  }

  if (verified) {
    return (
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-line bg-surface-raised p-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand/15">
            <CheckCircle2 className="h-7 w-7 text-brand" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink-emphasis text-balance">Email verified</h1>
          <p className="mt-3 font-mono text-sm leading-relaxed text-ink-secondary">
            Your account is now active. You can sign in and start forging your distribution engine.
          </p>
          <Link
            href="/sign-in"
            className={cn(
              buttonVariants(),
              "mt-6 h-12 w-full bg-ink-emphasis font-mono text-sm font-medium text-background hover:bg-ink-emphasis/90",
            )}
          >
            Continue to sign in
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border border-line bg-surface-raised p-8 text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand/15">
          <Mail className="h-6 w-6 text-brand" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-ink-emphasis text-balance">Verify your email</h1>
        <p className="mt-3 font-mono text-sm leading-relaxed text-ink-secondary">
          We sent a verification link to your inbox. Click it to activate your account. Didn&apos;t get it? Resend below.
        </p>

        {sent ? (
          <p className="mt-6 rounded-lg border border-line bg-surface px-4 py-3 font-mono text-sm text-ink-emphasis">
            Verification email sent. Check your inbox and spam folder.
          </p>
        ) : (
          <form onSubmit={handleResend} className="mt-6 flex flex-col gap-3 text-left">
            <label htmlFor="resend-email" className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
              Email
            </label>
            <input
              id="resend-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@studio.com"
              className="w-full rounded-lg border border-line bg-surface px-4 py-3 font-mono text-sm text-ink-emphasis placeholder:text-ink-muted outline-none transition-colors focus:border-brand"
            />
            {error && (
              <p role="alert" className="font-mono text-sm text-brand">
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={sending}
              className="h-12 w-full gap-2 bg-ink-emphasis font-mono text-sm font-medium text-background hover:bg-ink-emphasis/90"
            >
              {sending ? <Loader2 className="size-4 animate-spin" /> : null}
              {sending ? "Sending..." : "Resend verification email"}
            </Button>
          </form>
        )}

        <Link href="/sign-in" className="mt-6 inline-block font-mono text-sm text-ink-secondary hover:text-ink-emphasis">
          Back to sign in
        </Link>
      </div>
    </div>
  )
}
