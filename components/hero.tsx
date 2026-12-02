import { ArrowRight, Globe, Wand2, Download, CalendarClock, Fingerprint, Video, Calendar, Upload, LayoutDashboard, Users, User } from "lucide-react"
import type { ComponentType } from "react"
import { HeroGlobeLazy, HeroLiquidLazy } from "@/components/hero-visuals"
import { HeroBadge } from "@/components/hero-badge"
import type { Seats } from "@/lib/seats"


function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.79 1.54V6.79a4.85 4.85 0 0 1-1.02-.1z" />
    </svg>
  )
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  )
}

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

const ACCOUNTS: {
  handle: string
  platform: string
  status: "posted" | "queued"
  Icon: ComponentType<{ className?: string }>
}[] = [
  { handle: "@nyc_creator_02",  platform: "TikTok",    status: "posted", Icon: TikTokIcon    },
  { handle: "@paris_studio",    platform: "Instagram", status: "posted", Icon: InstagramIcon },
  { handle: "TechDaily Clips",  platform: "YouTube",   status: "posted", Icon: YouTubeIcon   },
  { handle: "TechDaily Shorts", platform: "YouTube",   status: "queued", Icon: YouTubeIcon   },
]

export function Hero({ seats }: { seats: Seats | null }) {
  return (
    <section id="top" className="relative isolate overflow-hidden bg-black pt-24 pb-20 md:pt-32 lg:flex lg:min-h-svh lg:items-center lg:pt-20 lg:pb-12">
      {/* Background: the RedForge liquid film, in near-black tones */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <HeroLiquidLazy
          className="mf-fade-in absolute inset-0"
          background="#000000"
          color1="#2e2f34"
          color2="#55575e"
          speed={28}
          flow={120}
          ripple={0}
          hover={0}
        />
        {/* keep it dark behind the type, and melt into the page below */}
        <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_25%_45%,rgba(0,0,0,0.8),rgba(0,0,0,0.45)_80%)]" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-background" />
      </div>

      <div className="container mx-auto grid w-full grid-cols-1 items-center px-4 md:px-6 lg:grid-cols-[1.25fr_1fr]">
        {/* Globe: above the copy on phones (like Resend), on the right on desktop. Tilted on its axis. */}
        <div className="relative mx-auto aspect-square w-[min(72vw,340px)] -rotate-[16deg] lg:order-2 lg:-mr-[4vw] lg:w-full lg:max-w-[600px]">
          <HeroGlobeLazy className="mf-fade-in h-full w-full" />
        </div>

        <div className="relative z-10 mx-auto mt-4 max-w-2xl text-center lg:order-1 lg:mx-0 lg:mt-0 lg:text-left">
          <HeroBadge />

          {/* Two lines on every screen: each line is kept whole and the size follows the viewport. */}
          <h1 className="mt-7 text-[min(8.4vw,4.25rem)] font-extrabold leading-[1.02] tracking-tight text-ink-emphasis lg:text-[min(4.1vw,4.25rem)]">
            <span className="block whitespace-nowrap">Post to every account,</span>
            <span className="block whitespace-nowrap">from one click</span>
          </h1>

          <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-ink-secondary lg:mx-0">
            Upload once, publish everywhere. Every account runs in its own isolated browser and proxy.
          </p>

          <div className="mt-10 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center sm:gap-6 lg:justify-start">
            <a
              href="#pricing"
              className="flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.06] px-7 py-3.5 text-base font-semibold text-ink-emphasis shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-sm transition-colors hover:bg-white/[0.1]"
            >
              Get Media Forge
            </a>
            <a
              href="#how-it-works"
              className="flex items-center justify-center gap-1.5 whitespace-nowrap px-2 py-3.5 text-base font-semibold text-ink-secondary transition-colors hover:text-ink-emphasis"
            >
              See how it works
              <ArrowRight className="size-4" />
            </a>
            {seats && (
            <p
              className="flex items-center justify-center gap-2 py-3.5 font-mono text-sm tabular-nums text-ink-secondary sm:pl-2"
              aria-label={`${seats.taken} of ${seats.limit} seats taken`}
              title="Paid seats taken"
            >
              <User className="size-4" aria-hidden />
              <span className="text-ink-emphasis">{seats.taken}</span>
              <span>/ {seats.limit}</span>
            </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

const MAIN_NAV = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: Users,           label: "Accounts" },
]

const TOOLS = [
  { icon: Globe,         label: "Proxy" },
  { icon: Wand2,         label: "Uniquify" },
  { icon: Download,      label: "Downloader" },
  { icon: CalendarClock, label: "Scheduled Jobs" },
  { icon: Fingerprint,   label: "Browser & Fingerprints" },
]

function HeroPanel() {
  return (
    <div className="relative mx-auto w-full">
      <div aria-hidden className="absolute -inset-8 -z-10 rounded-[2rem] bg-brand/20 blur-3xl" />
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">

        {/* chrome bar */}
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-brand" />
            <span className="text-sm font-semibold text-ink-primary">Project: TechDaily US</span>
          </div>
          <div className="flex gap-2">
            <span className="size-3 rounded-full bg-[#ff5f57]" />
            <span className="size-3 rounded-full bg-[#febc2e]" />
            <span className="size-3 rounded-full bg-[#28c840]" />
          </div>
        </div>

        {/* two-column body */}
        <div className="flex">
          {/* LEFT — nav panel */}
          <div className="hidden w-56 shrink-0 flex-col gap-0.5 border-r border-border bg-surface-raised p-2.5 md:flex">
            <p className="px-2.5 pb-1.5 pt-1 font-mono text-[10px] uppercase tracking-wider text-ink-muted">Main</p>
            {MAIN_NAV.map((t) => (
              <div
                key={t.label}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 ${
                  t.active
                    ? "bg-brand/15 text-brand"
                    : "text-ink-secondary"
                }`}
              >
                <t.icon className="size-4 shrink-0" />
                <span className="truncate text-sm font-medium">{t.label}</span>
              </div>
            ))}

            <p className="px-2.5 pb-1.5 pt-4 font-mono text-[10px] uppercase tracking-wider text-ink-muted">Tools</p>
            {TOOLS.map((t) => (
              <div
                key={t.label}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-ink-secondary"
              >
                <t.icon className="size-4 shrink-0" />
                <span className="truncate text-sm font-medium">{t.label}</span>
              </div>
            ))}
          </div>

          {/* RIGHT — accounts list */}
          <div className="flex min-w-0 flex-1 flex-col px-4 py-5 sm:px-8">
            <p className="mb-3 font-mono text-xs text-ink-muted">Publishing 1 video to 4 accounts…</p>
            <div className="flex flex-col gap-2">
              {ACCOUNTS.map((a, i) => (
                <div
                  key={`${a.handle}-${i}`}
                  className="flex items-center gap-3 rounded-xl border border-border bg-surface-raised px-3 py-3 sm:px-4"
                >
                  <span className="flex size-8 items-center justify-center rounded-md border border-border bg-surface text-ink-primary">
                    <a.Icon className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-col leading-tight">
                    <span className="truncate text-sm font-semibold text-ink-primary">{a.handle}</span>
                    <span className="truncate text-xs text-ink-muted">{a.platform}</span>
                  </span>
                  <span
                    className={`ml-auto font-mono text-xs ${
                      a.status === "queued" ? "text-brand" : "text-ink-muted"
                    }`}
                  >
                    {a.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* bottom bar — mirrors the two-column layout above */}
        <div className="flex flex-col border-t border-border md:flex-row">
          {/* LEFT — Select Video & Schedule, aligned under Browser & Fingerprints */}
          <div className="flex shrink-0 flex-row gap-2 border-b border-border bg-surface-raised p-2.5 md:w-56 md:flex-col md:border-b-0 md:border-r">
            <button className="flex flex-1 items-center justify-center gap-2.5 rounded-lg border border-border bg-surface px-3 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:border-brand/40 hover:bg-brand/5 hover:text-ink-primary md:flex-none md:justify-start">
              <Video className="size-4 shrink-0" />
              Select Video
            </button>
            <button className="flex flex-1 items-center justify-center gap-2.5 rounded-lg border border-border bg-surface px-3 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:border-brand/40 hover:bg-brand/5 hover:text-ink-primary md:flex-none md:justify-start">
              <Calendar className="size-4 shrink-0" />
              Schedule
            </button>
          </div>

          {/* RIGHT — video title, level with Start Upload */}
          <div className="flex min-w-0 flex-1 items-center gap-2 px-4 py-3.5 sm:gap-3 sm:px-8">
            <div className="min-w-0 flex-1 rounded-lg border border-border bg-surface-raised px-3 py-3 sm:px-4">
              <span className="block truncate font-mono text-sm text-ink-muted">Select Video title</span>
            </div>
            <button className="flex shrink-0 items-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-background transition-colors hover:bg-brand/90 sm:px-5">
              <Upload className="size-4" />
              <span className="hidden sm:inline">Start Upload</span>
              <span className="sm:hidden">Upload</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
