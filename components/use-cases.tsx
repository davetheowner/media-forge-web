"use client"

import { useState } from "react"
import { Upload, Users, ShieldCheck, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type Tab = {
  title: string
  desc: string
  icon: LucideIcon
}

const TABS: Tab[] = [
  {
    title: "Bulk Upload",
    desc: "Drop one video and send it to every account across all your connected platforms at once.",
    icon: Upload,
  },
  {
    title: "Account Warmup",
    desc: "Keep new accounts healthy with human-like activity before you start posting at scale.",
    icon: Users,
  },
  {
    title: "Identity Isolation",
    desc: "Spin up fresh anti-detect profiles with their own fingerprint and proxy in seconds.",
    icon: ShieldCheck,
  },
]

export function UseCases() {
  const [active, setActive] = useState(0)
  const tab = TABS[active]

  return (
    <section className="relative pt-32 pb-16 md:pt-48 md:pb-24">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mb-12 text-center">
          <h2 className="text-balance text-4xl font-extrabold tracking-tight text-ink-emphasis md:text-5xl">
            Real use cases
          </h2>
          <p className="mt-4 font-mono text-base text-ink-secondary">Scale your distribution without the busywork</p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[20rem_1fr]">
          <div className="flex flex-col gap-3">
            {TABS.map((t, i) => {
              const Icon = t.icon
              const isActive = i === active
              return (
                <button
                  key={t.title}
                  onClick={() => setActive(i)}
                  aria-pressed={isActive}
                  className={cn(
                    "rounded-2xl border p-5 text-left transition-colors",
                    isActive
                      ? "border-brand/50 bg-surface ring-1 ring-brand/30"
                      : "border-border bg-surface hover:border-border/80",
                  )}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex size-9 items-center justify-center rounded-lg",
                        isActive ? "bg-brand/20 text-brand" : "bg-surface-raised text-ink-secondary",
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="text-base font-bold text-ink-emphasis">{t.title}</span>
                  </span>
                  {isActive && <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{t.desc}</p>}
                </button>
              )
            })}
          </div>

          {/* preview */}
          <div className="overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-5 py-3">
              <span className="font-mono text-xs text-ink-muted">media-forge / broadcast</span>
              <div className="flex gap-1.5">
                <span className="size-2.5 rounded-full bg-muted" />
                <span className="size-2.5 rounded-full bg-muted" />
                <span className="size-2.5 rounded-full bg-brand" />
              </div>
            </div>
            <div className="relative aspect-video">
              <div className="bg-grid-field absolute inset-0 opacity-40" />
              <div className="absolute inset-0 flex items-center justify-center">
                <tab.icon className="size-16 text-ink-muted" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}