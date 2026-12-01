"use client"

import { useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { issueDesktopSession } from "@/app/desktop/google/actions"
import { DESKTOP_CALLBACK_URL } from "@/app/desktop/google/params"

const cardClass = "w-full max-w-md rounded-2xl border border-line bg-surface-raised p-8 text-center"
const buttonClass = "h-12 w-full bg-brand font-mono text-sm font-medium text-brand-foreground hover:bg-brand/90"

/** Not signed in on the site: go straight to Google, then come back here. */
export function DesktopGoogleStart({ callbackURL }: { callbackURL: string }) {
  const [error, setError] = useState<string | null>(null)
  const started = useRef(false)

  async function start() {
    setError(null)
    try {
      await (authClient.signIn as any).social({ provider: "google", callbackURL })
    } catch {
      setError("Could not start Google sign-in.")
    }
  }

  useEffect(() => {
    if (started.current) return
    started.current = true
    start()
  }, [])

  return (
    <div className={cardClass}>
      <h1 className="text-2xl font-bold text-ink-emphasis">Sign in to Media Forge</h1>
      <p className="mt-2 font-mono text-sm text-ink-secondary">Opening Google…</p>
      {error ? (
        <>
          <p role="alert" className="mt-4 font-mono text-sm text-brand">
            {error}
          </p>
          <Button onClick={start} className={`mt-6 ${buttonClass}`}>
            Continue with Google
          </Button>
        </>
      ) : (
        <Loader2 className="mx-auto mt-6 size-5 animate-spin text-ink-muted" aria-hidden />
      )}
    </div>
  )
}

/** Signed in on the site: confirm the account, then hand the session to the app. */
export function DesktopGoogleFinish({
  hwid,
  state,
  name,
  email,
  restartURL,
}: {
  hwid: string
  state: string
  name: string
  email: string
  restartURL: string
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [session, setSession] = useState<{ token: string; login: string } | null>(null)

  useEffect(() => {
    // POST, not a redirect: the token stays out of the URL and browser history.
    if (session) formRef.current?.submit()
  }, [session])

  async function open() {
    setLoading(true)
    setError(null)
    const res = await issueDesktopSession(hwid)
    if (!res.ok) {
      setError(res.error)
      setLoading(false)
      return
    }
    setSession({ token: res.token, login: res.login })
  }

  async function switchAccount() {
    setLoading(true)
    await authClient.signOut()
    window.location.href = restartURL
  }

  return (
    <div className={cardClass}>
      <h1 className="text-2xl font-bold text-ink-emphasis">Open Media Forge</h1>
      <p className="mt-2 font-mono text-sm text-ink-secondary">Sign in to the desktop app as</p>
      <p className="mt-4 text-lg font-semibold text-ink-emphasis">{name}</p>
      <p className="font-mono text-sm text-ink-muted">{email}</p>

      {error && (
        <p role="alert" className="mt-4 font-mono text-sm text-brand">
          {error}
        </p>
      )}

      <Button onClick={open} disabled={loading} className={`mt-6 ${buttonClass}`}>
        {loading ? <Loader2 className="mx-auto size-4 animate-spin" /> : "Open the app"}
      </Button>
      <button
        type="button"
        onClick={switchAccount}
        disabled={loading}
        className="mt-4 font-mono text-xs text-ink-muted underline underline-offset-2 hover:text-ink-emphasis disabled:opacity-50"
      >
        Use another Google account
      </button>
      <p className="mt-6 font-mono text-xs text-ink-muted">
        Signing in here signs Media Forge out on any other computer.
      </p>

      {session && (
        <form ref={formRef} method="post" action={DESKTOP_CALLBACK_URL} className="hidden">
          <input type="hidden" name="token" value={session.token} />
          <input type="hidden" name="user" value={session.login} />
          <input type="hidden" name="state" value={state} />
        </form>
      )}
    </div>
  )
}
