"use client"

import { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Eye, EyeOff, CheckCircle2 } from "lucide-react"
import { BrandMark } from "@/components/brand-logo"

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token") ?? ""

  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (password !== confirm) {
      setError("Passwords do not match.")
      return
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.")
      return
    }
    if (!token) {
      setError("Invalid or expired reset link. Please request a new one.")
      return
    }
    setLoading(true)
    try {
      const { data, error } = await authClient.resetPassword({ newPassword: password, token })
      if (error) {
        const msg = (error as any).message ?? (error as any).code ?? ""
        if (/INVALID_TOKEN|expired/i.test(msg)) {
          setError("This reset link has expired or already been used. Please request a new one.")
        } else if (/TOO_SHORT|short/i.test(msg)) {
          setError("Password is too short — minimum 8 characters.")
        } else {
          setError(msg || "Reset failed. The link may have expired.")
        }
      } else {
        setDone(true)
        setTimeout(() => router.push("/sign-in"), 3000)
      }
    } catch (err) {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    "w-full rounded-lg border border-line bg-surface px-4 py-3 font-mono text-sm text-ink-emphasis placeholder:text-ink-muted outline-none transition-colors focus:border-brand"

  return (
    <div className="w-full max-w-md rounded-2xl border border-line bg-surface-raised p-8">
      {done ? (
        <div className="text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand/15">
            <CheckCircle2 className="h-6 w-6 text-brand" />
          </div>
          <h1 className="text-2xl font-bold text-ink-emphasis">Password updated</h1>
          <p className="mt-3 font-mono text-sm leading-relaxed text-ink-secondary">
            Your password has been reset successfully. Redirecting to sign in&hellip;
          </p>
          <Link href="/sign-in" className="mt-6 inline-block font-mono text-sm text-brand hover:underline">
            Go to sign in
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-ink-emphasis">Set new password</h1>
            <p className="mt-2 font-mono text-sm text-ink-secondary">
              Choose a strong password for your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
                New password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className={inputClass + " pr-11"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-emphasis transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="confirm" className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
                Confirm password
              </label>
              <input
                id="confirm"
                type={showPassword ? "text" : "password"}
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter your password"
                className={inputClass}
              />
            </div>

            {error && (
              <p role="alert" className="font-mono text-sm text-brand">
                {error}
              </p>
            )}

            {!token && (
              <p className="font-mono text-sm text-brand">
                Invalid or expired link.{" "}
                <Link href="/forgot-password" className="underline">
                  Request a new one
                </Link>
              </p>
            )}

            <Button
              type="submit"
              disabled={loading || !token}
              className="h-12 w-full bg-brand font-mono text-sm font-medium text-brand-foreground hover:bg-brand/90"
            >
              {loading ? "Updating..." : "Update password"}
            </Button>
          </form>
        </>
      )}
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-16">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <BrandMark size={32} />
        <span className="text-lg font-bold text-ink-emphasis">Media Forge</span>
      </Link>
      <Suspense fallback={<div className="font-mono text-sm text-ink-muted">Loading&hellip;</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  )
}
