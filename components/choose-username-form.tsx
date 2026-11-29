"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { setUsername } from "@/app/onboarding/actions"

export function ChooseUsernameForm({ redirectTo = "/profile" }: { redirectTo?: string }) {
  const router = useRouter()
  const [value, setValue] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const res = await setUsername(value)
    setLoading(false)
    if (!res.ok) {
      setError(res.error ?? "Something went wrong.")
      return
    }
    router.push(redirectTo)
    router.refresh()
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-line bg-surface-raised p-8">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-ink-emphasis">Choose a username</h1>
        <p className="mt-2 font-mono text-sm text-ink-secondary">
          This is how you&apos;ll appear in the community. It can&apos;t be changed later.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex items-center rounded-lg border border-line bg-surface pl-4 focus-within:border-brand">
          <span className="font-mono text-sm text-ink-muted">@</span>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="username"
            autoFocus
            className="w-full bg-transparent px-2 py-3 font-mono text-sm text-ink-emphasis outline-none placeholder:text-ink-muted"
          />
        </div>
        {error && (
          <p role="alert" className="font-mono text-sm text-brand">
            {error}
          </p>
        )}
        <Button
          type="submit"
          disabled={loading || value.trim().length < 3}
          className="h-12 w-full bg-brand font-mono text-sm font-medium text-brand-foreground hover:bg-brand/90"
        >
          {loading ? <Loader2 className="mx-auto size-4 animate-spin" /> : "Continue"}
        </Button>
      </form>
    </div>
  )
}