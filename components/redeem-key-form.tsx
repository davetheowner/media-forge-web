"use client"

import { useState } from "react"
import Link from "next/link"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { redeemAccessKey } from "@/app/redeem/actions"

export function RedeemKeyForm({ initialCode = "" }: { initialCode?: string }) {
  const [code, setCode] = useState(initialCode)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<{ planName: string; expiresOn: string | null } | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const res = await redeemAccessKey(code)
    setLoading(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setDone({ planName: res.planName, expiresOn: res.expiresOn })
  }

  if (done) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface-raised p-8 text-center">
        <h1 className="text-2xl font-bold text-ink-emphasis">Your seat is ready</h1>
        <p className="mt-3 font-mono text-sm leading-relaxed text-ink-secondary">
          {done.planName} is active{done.expiresOn ? ` until ${done.expiresOn}` : ""}. Download the app and sign in
          with the same account.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <Link
            href="/download"
            className="flex h-12 w-full items-center justify-center rounded-lg bg-brand font-mono text-sm font-medium text-brand-foreground transition-colors hover:bg-brand/90"
          >
            Download Media Forge
          </Link>
          <Link href="/profile" className="font-mono text-xs text-ink-muted underline underline-offset-2 hover:text-ink-emphasis">
            Go to your profile
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-line bg-surface-raised p-8">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-ink-emphasis">Redeem an access key</h1>
        <p className="mt-2 font-mono text-sm text-ink-secondary">Your key holds a seat on Media Forge for you.</p>
      </div>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="MF-XXXX-XXXX-XXXX"
          autoFocus
          autoComplete="off"
          spellCheck={false}
          aria-label="Access key"
          className="w-full rounded-lg border border-line bg-surface px-4 py-3 text-center font-mono text-sm uppercase tracking-wider text-ink-emphasis outline-none placeholder:text-ink-muted focus:border-brand"
        />
        {error && (
          <p role="alert" className="font-mono text-sm text-brand">
            {error}
          </p>
        )}
        <Button
          type="submit"
          disabled={loading || code.trim().length < 12}
          className="h-12 w-full bg-brand font-mono text-sm font-medium text-brand-foreground hover:bg-brand/90"
        >
          {loading ? <Loader2 className="mx-auto size-4 animate-spin" /> : "Redeem"}
        </Button>
      </form>
    </div>
  )
}
