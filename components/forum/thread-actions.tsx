"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { CheckCircle2, Pin, Trash2, Loader2 } from "lucide-react"
import { toggleSolved, togglePinned, deleteDiscussion } from "@/app/community/actions"

export function ThreadActions({
  discussionId,
  isQa,
  canMarkSolved,
  solved,
  canManage,
  pinned,
  canDelete,
}: {
  discussionId: string
  isQa: boolean
  canMarkSolved: boolean
  solved: boolean
  canManage: boolean
  pinned: boolean
  canDelete: boolean
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [state, setState] = useState({ solved, pinned })

  function doSolve() {
    startTransition(async () => {
      const res = await toggleSolved(discussionId)
      if ("solved" in res) setState((s) => ({ ...s, solved: !!res.solved }))
      router.refresh()
    })
  }
  function doPin() {
    startTransition(async () => {
      const res = await togglePinned(discussionId)
      if ("pinned" in res) setState((s) => ({ ...s, pinned: !!res.pinned }))
      router.refresh()
    })
  }
  function doDelete() {
    if (!confirm("Delete this entire thread?")) return
    startTransition(async () => {
      await deleteDiscussion(discussionId)
      router.push("/community")
      router.refresh()
    })
  }

  const btn =
    "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors disabled:opacity-60"

  return (
    <div className="flex flex-wrap items-center gap-2">
      {isQa && canMarkSolved && (
        <button
          type="button"
          onClick={doSolve}
          disabled={pending}
          className={`${btn} ${
            state.solved
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
              : "border-border bg-surface text-ink-secondary hover:text-ink-emphasis"
          }`}
        >
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
          {state.solved ? "Solved" : "Mark solved"}
        </button>
      )}
      {canManage && (
        <button
          type="button"
          onClick={doPin}
          disabled={pending}
          className={`${btn} ${
            state.pinned
              ? "border-brand/40 bg-brand/10 text-brand"
              : "border-border bg-surface text-ink-secondary hover:text-ink-emphasis"
          }`}
        >
          <Pin className="h-3.5 w-3.5" />
          {state.pinned ? "Pinned" : "Pin"}
        </button>
      )}
      {canDelete && (
        <button
          type="button"
          onClick={doDelete}
          disabled={pending}
          className={`${btn} border-border bg-surface text-ink-muted hover:text-brand`}
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </button>
      )}
    </div>
  )
}
