"use client"

import { useState } from "react"
import { Fingerprint, Globe, CalendarClock } from "lucide-react"
import { cn } from "@/lib/utils"

const PLATFORMS = [
  "TikTok",
  "Instagram",
  "YouTube",
  "Facebook",
  "TikTok",
  "Instagram",
  "YouTube",
  "Facebook",
  "TikTok",
  "Instagram",
  "YouTube",
  "Facebook",
]

const PROFILES = [
  { label: "Real", desc: "Authentic device signature" },
  { label: "Easy", desc: "1-click isolated sandbox" },
  { label: "Advanced", desc: "Dynamic hardware emulation" },
]

export function Features() {
  return (
        <section id="features" className="relative pt-24 pb-16 md:pt-36 md:pb-24">
      <div className="container mx-auto px-4 md:px-6">
        {/* All platforms in one */}
        <div className="relative overflow-hidden rounded-3xl border border-border bg-surface">
          <div className="bg-grid-field absolute inset-0 opacity-60" />
          <div className="relative grid grid-cols-1 gap-8 p-8 md:grid-cols-2 md:p-12">
            <div className="flex flex-col justify-center">
              <h3 className="text-3xl font-extrabold tracking-tight text-ink-emphasis md:text-4xl">
                Every platform, one upload
              </h3>
              <p className="mt-4 max-w-md leading-relaxed text-ink-secondary">
                Media Forge pushes a single piece of content to all of your accounts across every major network — no
                copy-pasting, no logging in and out.
              </p>
            </div>

            <div className="flex flex-col gap-3 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
              {[0, 1, 2].map((row) => (
                <div
                  key={row}
                  className="flex w-max gap-3"
                  style={{
                    animation: `mf-marquee ${22 + row * 6}s linear infinite`,
                    animationDirection: row % 2 ? "reverse" : "normal",
                  }}
                >
                  {[...PLATFORMS, ...PLATFORMS].map((tool, i) => (
                    <span
                      key={`${row}-${tool}-${i}`}
                      className="whitespace-nowrap rounded-xl border border-border bg-surface-raised px-4 py-3 text-sm font-semibold text-ink-primary"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Feature trio */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <FeatureCard
            icon={Fingerprint}
            title="Unique Fingerprints"
            desc="Every account runs in its own isolated browser profile — separate device, timezone, and fingerprint — ensuring total privacy and preventing cross-contamination."
          >
            <ProfileVisual />
          </FeatureCard>

          <FeatureCard
            icon={Globe}
            title="Proxy Per Account"
            desc="Assign a dedicated residential or mobile proxy to each profile. Accounts always log in from a consistent, clean IP."
          >
            <ProxyVisual />
          </FeatureCard>

          <FeatureCard
            icon={CalendarClock}
            title="Bulk Scheduling"
            desc="Queue weeks of content across hundreds of accounts. Stagger post times automatically for optimal audience engagement and organic reach."
          >
            <ScheduleVisual />
          </FeatureCard>
        </div>
      </div>
    </section>
  )
}

function FeatureCard({
  icon: Icon,
  title,
  desc,
  children,
}: {
  icon: typeof Globe
  title: string
  desc: string
  children: React.ReactNode
}) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6">
      <span className="flex size-10 items-center justify-center rounded-lg bg-brand/15 text-brand">
        <Icon className="size-5" />
      </span>
      <h3 className="mt-5 text-xl font-bold text-ink-emphasis">{title}</h3>
      <p className="mt-2 min-h-[72px] text-sm leading-relaxed text-ink-secondary">{desc}</p>
      <div className="mt-6 flex flex-1 flex-col justify-center">{children}</div>
    </div>
  )
}

function ProxyVisual() {
  const rows = [
    { acct: "California_residential", proxy: "172.56.21··· · US", live: true },
    { acct: "Manchester_static", proxy: "82.132.14··· · UK", live: true },
    { acct: "brand_de_server", proxy: "138.201.89··· · DE", live: false },
    { acct: "NY_mobile_4G", proxy: "107.77.210··· · US", live: true },
    { acct: "London_isp_home", proxy: "90.254.12··· · UK", live: true },
    { acct: "Frankfurt_datacenter", proxy: "46.4.112··· · DE", live: false },
    { acct: "Texas_static_01", proxy: "67.205.14··· · US", live: true },
    { acct: "Paris_residential", proxy: "176.155.88··· · FR", live: true },
    { acct: "Tokyo_aws_node", proxy: "3.112.45··· · JP", live: false },

  ]
  return (
    <div className="flex w-full flex-col gap-2 rounded-xl border border-border bg-surface-raised p-3 font-mono text-xs">
      {rows.map((r) => (
        <div key={r.acct} className="flex w-full items-center gap-2">
          <span className={cn("size-1.5 shrink-0 rounded-full", r.live ? "bg-brand" : "bg-ink-muted")} />
          <span className="min-w-0 flex-1 truncate text-ink-primary">{r.acct}</span>
          <span className="shrink-0 text-ink-muted">{r.proxy}</span>
        </div>
      ))}
    </div>
  )
}

function ProfileVisual() {
  const [active, setActive] = useState(2)
  return (
    <div className="flex flex-col gap-2">
      {PROFILES.map((d, i) => {
        const isActive = i === active
        return (
          <button
            key={d.label}
            onClick={() => setActive(i)}
            aria-pressed={isActive}
            className={cn(
              "flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
              isActive ? "border-brand/50 bg-brand/10" : "border-border bg-surface-raised hover:border-border/80",
            )}
          >
            <span className="relative flex size-3 items-center justify-center">
              <span className={cn("size-3 rounded-full", isActive ? "bg-brand" : "bg-ink-muted")} />
              {isActive && (
                <span
                  className="absolute size-3 rounded-full bg-brand"
                  style={{ animation: "mf-pulse-ring 1.8s ease-out infinite" }}
                />
              )}
            </span>
            <span>
              <span className={cn("block text-sm font-semibold", isActive ? "text-ink-emphasis" : "text-ink-primary")}>
                {d.label}
              </span>
              <span className="block text-xs text-ink-muted">{d.desc}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

function ScheduleVisual() {
  const slots = [
    { label: "Mon 09:00 · 42 accounts", active: true },
    { label: "Mon 13:30 · 38 accounts", active: false },
    { label: "Tue 10:15 · 51 accounts", active: true },
    { label: "Wed 18:00 · 47 accounts", active: false },
    { label: "Thu 08:45 · 62 accounts", active: true },
    { label: "Thu 14:20 · 29 accounts", active: false },
    { label: "Fri 11:00 · 55 accounts", active: true },
    { label: "Sat 20:30 · 18 accounts", active: false },
    { label: "Sun 16:15 · 73 accounts", active: true },
  ]
  return (
    <div className="flex w-full flex-col gap-2 rounded-xl border border-border bg-surface-raised p-3 font-mono text-xs">
      {slots.map((item) => (
        <div key={item.label} className="flex w-full items-center gap-2">
          <span className={cn("size-1.5 shrink-0 rounded-full", item.active ? "bg-brand" : "bg-ink-muted")} />
          <span className={cn("flex-1", item.active ? "text-ink-primary" : "text-ink-muted")}>{item.label}</span>
        </div>
      ))}
    </div>
  )
}
