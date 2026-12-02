"use client"

import type React from "react"
import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Mail, Eye, EyeOff } from "lucide-react"

type Mode = "sign-in" | "sign-up"

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.71-1.57 2.68-3.88 2.68-6.62Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.34A9 9 0 0 0 9 18Z"
      />
      <path fill="#FBBC05" d="M3.97 10.72A5.4 5.4 0 0 1 3.68 9c0-.6.1-1.18.29-1.72V4.94H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.06l3.01-2.34Z" />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.94l3.01 2.34C4.68 5.16 6.66 3.58 9 3.58Z"
      />
    </svg>
  )
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  // Only same-site paths: the value comes from the URL.
  const rawRedirect = searchParams.get("redirect")
  const hasRedirect = Boolean(rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//"))
  const redirectTo = hasRedirect ? (rawRedirect as string) : "/profile"
  const isSignUp = mode === "sign-up"

  const [name, setName] = useState("")
  const [login, setLogin] = useState("")
  const [email, setEmail] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [verifySent, setVerifySent] = useState(false)

  // Исправлено: React.FormEvent<HTMLFormElement> вместо FormEvent
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    if (isSignUp && password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.")
      return
    }

    setLoading(true)
    try {
      if (isSignUp) {
        const cleanUsername = username.trim().replace(/^@/, "")
        if (!/^[A-Za-z0-9_]{3,20}$/.test(cleanUsername)) {
          setError("Username must be 3-20 characters: letters, numbers and underscores.")
          return
        }
        
        const check = await fetch("/api/auth-lookup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "check", username: cleanUsername }),
        }).then((r) => r.json())
        
        if (!check.available) {
          setError(check.reason ?? "That username is already taken.")
          return
        }

        // Если на signUp тоже ругается, можно сделать: (authClient.signUp as any).email(...)
        const { data, error: authError } = await (authClient.signUp as any).email({
          email,
          password,
          name,
          username: cleanUsername,
          // The verification link signs the user in; land them where they were headed.
          callbackURL: hasRedirect ? redirectTo : "/verify-email?status=success",
        })
        
        if (authError) {
          if (authError.status === 403 || /verif/i.test(authError.message ?? "")) {
            setVerifySent(true)
            return
          }
          setError(authError.message ?? "Could not create account.")
          return
        }

        // No separate desktop registration: the desktop server reads the same database.

        if (!data?.token) {
          setVerifySent(true)
          return
        }
      } else {
        // Email: Better Auth directly. Username: /api/login resolves it on the server,
        // so other users' emails are never exposed to the browser.
        const trimmedLogin = login.trim()
        let authError: { status?: number; message?: string } | null = null
        if (trimmedLogin.includes("@")) {
          const result = await (authClient.signIn as any).email({ email: trimmedLogin.toLowerCase(), password })
          authError = result.error ?? null
        } else {
          const res = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ login: trimmedLogin, password }),
          })
          if (!res.ok) {
            const payload = await res.json().catch(() => ({}))
            authError = { status: res.status, message: payload.message }
          }
        }
        if (authError) {
          if (authError.status === 403 || /verif/i.test(authError.message ?? "")) {
            setError("Please verify your email before signing in. Check your inbox.")
            return
          }
          setError(authError.message ?? "Invalid login or password.")
          return
        }
      }
      router.push(redirectTo)
      router.refresh()
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogle() {
  setError(null)
  setGoogleLoading(true)
  try {
    await (authClient.signIn as any).social({
      provider: "google",
      callbackURL: `/onboarding/username?redirect=${encodeURIComponent(redirectTo)}`,
    })
  } catch {
    setError("Could not start Google sign-in.")
    setGoogleLoading(false)
  }
  }

  const labelClass = "font-mono text-xs uppercase tracking-wider text-ink-secondary"
  const inputClass =
    "w-full rounded-lg border border-line bg-surface px-4 py-3 font-mono text-sm text-ink-emphasis placeholder:text-ink-muted outline-none transition-colors focus:border-brand"

  if (verifySent) {
    return (
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-line bg-surface-raised p-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand/15">
            <Mail className="h-6 w-6 text-brand" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink-emphasis text-balance">Check your email</h1>
          <p className="mt-3 font-mono text-sm leading-relaxed text-ink-secondary">
            We sent a verification link to <span className="text-ink-emphasis">{email}</span>. Click the link in that
            email to activate your account.
          </p>
          <p className="mt-6 font-mono text-xs text-ink-muted">
            Didn&apos;t get it? Check your spam folder, or{" "}
            <Link href="/verify-email" className="text-brand hover:underline">
              resend the link
            </Link>
            .
          </p>
          <Link
            href="/sign-in"
            className="mt-6 inline-block font-mono text-sm text-ink-secondary hover:text-ink-emphasis"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border border-line bg-surface-raised p-8">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-semibold text-ink-emphasis text-balance">
            {isSignUp ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 font-mono text-sm text-ink-secondary">
            {isSignUp ? "Start forging your distribution engine." : "Sign in to your Media Forge workspace."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isSignUp && (
            <div className="flex flex-col gap-2">
              <label htmlFor="name" className={labelClass}>
                Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Creator"
                className={inputClass}
              />
            </div>
          )}

          {isSignUp ? (
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className={labelClass}>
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
          ) : (
            <div className="flex flex-col gap-2">
              <label htmlFor="login" className={labelClass}>
                Login
              </label>
              <input
                id="login"
                type="text"
                required
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder="Username or email"
                className={inputClass}
              />
            </div>
          )}

          {isSignUp && (
            <div className="flex flex-col gap-2">
              <label htmlFor="username" className={labelClass}>
                Username
              </label>
              <div className="flex items-center rounded-lg border border-line bg-surface pl-4 transition-colors focus-within:border-brand">
                <span className="font-mono text-sm text-ink-muted">@</span>
                <input
                  id="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="unique_handle"
                  className="w-full bg-transparent px-2 py-3 font-mono text-sm text-ink-emphasis outline-none placeholder:text-ink-muted"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className={labelClass}>
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignUp ? "At least 8 characters" : "Your password"}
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

          {isSignUp && (
            <div className="flex flex-col gap-2">
              <label htmlFor="confirm" className={labelClass}>
                Confirm password
              </label>
              <input
                id="confirm"
                type={showPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className={inputClass}
              />
            </div>
          )}

          {error && (
            <p role="alert" className="font-mono text-sm text-brand">
              {error}
            </p>
          )}

          {!isSignUp && (
            <div className="flex justify-end">
              <Link href="/forgot-password" className="font-mono text-xs text-ink-muted hover:text-brand transition-colors">
                Forgot password?
              </Link>
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="h-12 w-full bg-brand font-mono text-sm font-medium text-brand-foreground hover:bg-brand/90"
          >
            {loading ? "Please wait..." : isSignUp ? "Create account" : "Sign in"}
          </Button>
        </form>

        <div className="my-6 flex items-center gap-4">
          <span className="h-px flex-1 bg-line" />
          <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">or</span>
          <span className="h-px flex-1 bg-line" />
        </div>

        <Button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading}
          variant="outline"
          className="h-12 w-full gap-3 border-line bg-surface font-mono text-sm text-ink-emphasis hover:bg-surface-raised"
        >
          <GoogleIcon />
          {googleLoading ? "Redirecting..." : isSignUp ? "Sign up with Google" : "Log in with Google"}
        </Button>

        <p className="mt-6 text-center font-mono text-sm text-ink-secondary">
          {isSignUp ? "Already have an account? " : "Don't have an account? "}
          <Link
            href={`${isSignUp ? "/sign-in" : "/sign-up"}${hasRedirect ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
            className="text-brand hover:underline"
          >
            {isSignUp ? "Sign in" : "Sign up"}
          </Link>
        </p>
      </div>
    </div>
  )
}
