"use client"

import Link from "next/link"
import {
  Megaphone,
  GraduationCap,
  MessageSquare,
  HelpCircle,
  Fingerprint,
  Clapperboard,
  TrendingUp,
  Lightbulb,
  Trash2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { CATEGORIES } from "@/lib/forum"
import { RoleAvatar, LevelBadge } from "@/components/forum/role-badge"

const ICONS = {
  Megaphone,
  GraduationCap,
  MessageSquare,
  HelpCircle,
  Fingerprint,
  Clapperboard,
  TrendingUp,
  Lightbulb,
  Trash2,
} as const

export interface TopMember {
  id: string
  name: string | null
  image: string | null
  role: string | null
  reputation: number
}

export function ForumSidebar({
  counts,
  activeCategory,
  topMembers,
  newDiscussionSlot,
}: {
  counts: Record<string, number>
  activeCategory: string | null
  topMembers: TopMember[]
  newDiscussionSlot: React.ReactNode
}) {
  return (
    <aside className="flex w-full flex-col gap-6 lg:w-64 lg:shrink-0 lg:sticky lg:top-8 lg:self-start">
      <div>{newDiscussionSlot}</div>

      <nav className="flex flex-col gap-1">
        <Link
          href="/community"
          className={cn(
            "flex items-center justify-between rounded-lg px-3 py-2 font-mono text-sm transition-colors",
            !activeCategory
              ? "bg-brand/10 text-brand"
              : "text-ink-secondary hover:bg-surface hover:text-ink-emphasis",
          )}
        >
          <span className="flex items-center gap-2.5">
            <MessageSquare className="h-4 w-4" />
            All topics
          </span>
        </Link>

        {CATEGORIES.map((c) => {
          const Icon = ICONS[c.icon as keyof typeof ICONS] ?? MessageSquare
          const active = activeCategory === c.slug
          return (
            <Link
              key={c.slug}
              href={`/community?category=${c.slug}`}
              className={cn(
                "flex items-center justify-between rounded-lg px-3 py-2 font-mono text-sm transition-colors",
                active ? "bg-brand/10 text-brand" : "text-ink-secondary hover:bg-surface hover:text-ink-emphasis",
              )}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{c.label}</span>
              </span>
              {counts[c.slug] ? (
                <span className="ml-2 shrink-0 font-mono text-xs text-ink-muted">{counts[c.slug]}</span>
              ) : null}
            </Link>
          )
        })}
      </nav>

      <div className="rounded-2xl border border-line bg-surface-raised p-4">
        <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-ink-secondary">Top members this week</h3>
        {topMembers.length === 0 ? (
          <p className="font-mono text-xs text-ink-muted">No reputation yet.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {topMembers.map((m) => (
              <li key={m.id}>
                <Link href={`/community/u/${m.id}`} className="flex items-center gap-2.5 group">
                  <RoleAvatar name={m.name} image={m.image} role={m.role} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-xs text-ink-emphasis group-hover:text-brand">
                      {m.name ?? "Member"}
                    </span>
                    <LevelBadge reputation={m.reputation} />
                  </span>
                  <span className="font-mono text-xs text-ink-muted">{m.reputation}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  )
}
