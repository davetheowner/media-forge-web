"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronDown, MessageSquare } from "lucide-react"
import { BrandMark } from "@/components/brand-logo"
import { cn } from "@/lib/utils"
import { timeAgo } from "@/lib/forum"

export interface HotTopic {
  id: string
  title: string
  replies: number
  createdAt: Date | string
}

const RULES = [
  "Keep it civil — no personal attacks or harassment.",
  "No spam, referral links, or off-topic promotion.",
  "Search before posting duplicate questions.",
  "Share real tactics; respect others' funnels and sources.",
  "Mentors' articles are for learning — credit your sources.",
]

export function RightRail({ hot }: { hot: HotTopic[] }) {
  const [rulesOpen, setRulesOpen] = useState(true)

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-line bg-surface-raised p-4">
        <h3 className="mb-3 flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-ink-secondary">
          <BrandMark size={16} className="ring-0 bg-transparent" />
          Hot topics
        </h3>
        {hot.length === 0 ? (
          <p className="font-mono text-xs text-ink-muted">Nothing hot yet.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {hot.map((t) => (
              <li key={t.id}>
                <Link href={`/community/${t.id}`} className="group block">
                  <p className="line-clamp-2 font-mono text-xs text-ink-primary group-hover:text-brand">{t.title}</p>
                  <p className="mt-1 flex items-center gap-2 font-mono text-[10px] text-ink-muted">
                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      {t.replies}
                    </span>
                    · {timeAgo(t.createdAt)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-2xl border border-line bg-surface-raised p-4">
        <button
          type="button"
          onClick={() => setRulesOpen((v) => !v)}
          className="flex w-full items-center justify-between font-mono text-xs uppercase tracking-wider text-ink-secondary"
          aria-expanded={rulesOpen}
        >
          Forum rules
          <ChevronDown className={cn("h-4 w-4 transition-transform", rulesOpen && "rotate-180")} />
        </button>
        {rulesOpen && (
          <ol className="mt-3 flex list-decimal flex-col gap-2 pl-4">
            {RULES.map((r) => (
              <li key={r} className="font-mono text-xs leading-relaxed text-ink-muted">
                {r}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  )
}
