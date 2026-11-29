import Link from "next/link"
import { cn } from "@/lib/utils"

export function ViewTabs({ active }: { active: "discussions" | "articles" }) {
  const tabs = [
    { key: "discussions", label: "Discussions", href: "/community" },
    { key: "articles", label: "Mentor articles", href: "/community/articles" },
  ] as const
  return (
    <div className="flex items-center gap-1 rounded-xl border border-border bg-surface p-1">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          className={cn(
            "rounded-lg px-4 py-2 font-mono text-sm transition-colors",
            active === t.key ? "bg-brand text-brand-foreground" : "text-ink-secondary hover:text-ink-emphasis",
          )}
        >
          {t.label}
        </Link>
      ))}
    </div>
  )
}
