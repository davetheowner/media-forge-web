"use client"

import { useState, useTransition } from "react"
import { cn } from "@/lib/utils"
import { toggleReaction } from "@/app/community/actions"

export interface ReactionState {
  emoji: string
  count: number
  reacted: boolean
  users: string[]
}

export function ReactionsBar({
  targetType,
  targetId,
  emojis,
  initial,
}: {
  targetType: "discussion" | "message"
  targetId: string
  emojis: readonly string[]
  initial: ReactionState[]
}) {
  const [state, setState] = useState<ReactionState[]>(() =>
    emojis.map((e) => initial.find((i) => i.emoji === e) ?? { emoji: e, count: 0, reacted: false, users: [] }),
  )
  const [pending, startTransition] = useTransition()

  function react(emoji: string) {
    setState((prev) =>
      prev.map((r) =>
        r.emoji === emoji
          ? { ...r, reacted: !r.reacted, count: r.count + (r.reacted ? -1 : 1) }
          : r,
      ),
    )
    startTransition(async () => {
      await toggleReaction(targetType, targetId, emoji)
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {state.map((r) => (
        <button
          key={r.emoji}
          type="button"
          disabled={pending}
          onClick={() => react(r.emoji)}
          title={r.users.length ? r.users.join(", ") : "Be the first to react"}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors",
            r.reacted
              ? "border-brand/40 bg-brand/10 text-brand"
              : "border-border bg-surface text-ink-secondary hover:border-brand/30 hover:text-ink-emphasis",
          )}
        >
          <span className="text-sm leading-none">{r.emoji}</span>
          {r.count > 0 && <span>{r.count}</span>}
        </button>
      ))}
    </div>
  )
}
