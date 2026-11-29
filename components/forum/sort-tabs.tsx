"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { cn } from "@/lib/utils"

const SORTS = [
  { key: "new", label: "New" },
  { key: "popular", label: "Popular" },
  { key: "unanswered", label: "Unanswered" },
  { key: "solved", label: "Solved" },
]

export function SortTabs() {
  const pathname = usePathname()
  const params = useSearchParams()
  const active = params.get("sort") ?? "new"
  const category = params.get("category")

  function href(sort: string) {
    const p = new URLSearchParams()
    if (category) p.set("category", category)
    if (sort !== "new") p.set("sort", sort)
    const qs = p.toString()
    return qs ? `${pathname}?${qs}` : pathname
  }

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-surface p-1">
      {SORTS.map((s) => (
        <Link
          key={s.key}
          href={href(s.key)}
          className={cn(
            "rounded-lg px-3 py-1.5 font-mono text-xs transition-colors",
            active === s.key ? "bg-brand text-brand-foreground" : "text-ink-secondary hover:text-ink-emphasis",
          )}
        >
          {s.label}
        </Link>
      ))}
    </div>
  )
}
