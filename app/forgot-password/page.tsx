"use client"

import { useState } from "react"
import Link from "next/link"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Mail, ArrowLeft } from "lucide-react"
import { BrandMark } from "@/components/brand-logo"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const { error } = await authClient.forgetPassword({
        email,
        redirectTo: "/reset-password",
      })
      if (error) {
        // Never reveal whether an email exists — always show the generic
        // "check your inbox" message to prevent account enumeration.
        console.error("[forgot-password]", error)
        setSent(true)
      } else {
        setSent(true)
      }
    } catch (err) {
      console.error("[forgot-password] unexpected error", err)
      // Still show success to prevent enumeration
      setSent(true)
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    "w-full rounded-lg border border-line bg-surface px-4 py-3 font-mono text-sm text-ink-emphasis placeholder:text-ink-muted outline-none transition-colors focus:border-brand"

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-16">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <BrandMark size={32} />
        <span className="text-lg font-bold text-ink-emphasis">Media Forge</span>
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-line bg-surface-raised p-8">
        {sent ? (
          <div className="text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand/15">
              <Mail className="h-6 w-6 text-brand" />
            </div>
            <h1 className="text-2xl font-bold text-ink-emphasis">Check your email</h1>
            <p className="mt-3 font-mono text-sm leading-relaxed text-ink-secondary">
              If an account exists for <span className="text-ink-emphasis">{email}</span>, we&apos;ve sent a password reset link. Check your inbox and spam folder.
            </p>
            <Link
              href="/sign-in"
              className="mt-6 inline-flex items-center gap-2 font-mono text-sm text-ink-muted hover:text-ink-emphasis transition-colors"
            >
              <ArrowLeft className="size-4" />
              Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8 text-center">
              <h1 className="text-3xl font-bold text-ink-emphasis">Forgot password?</h1>
              <p className="mt-2 font-mono text-sm text-ink-secondary">
                Enter your email and we&apos;ll send you a reset link.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.com"
                  className={inputClass}
                />
              </div>

              {error && (
                <p role="alert" className="font-mono text-sm text-brand">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="h-12 w-full bg-brand font-mono text-sm font-medium text-brand-foreground hover:bg-brand/90"
              >
                {loading ? "Sending..." : "Send reset link"}
              </Button>
            </form>

            <p className="mt-6 text-center font-mono text-sm text-ink-secondary">
              Remember it?{" "}
              <Link href="/sign-in" className="text-brand hover:underline">
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}
