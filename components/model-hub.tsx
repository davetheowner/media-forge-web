import type { ComponentType } from "react"
import { Laptop, Send, ChevronDown, Download, Wand2, Fingerprint, Globe } from "lucide-react"
import { BrandMark } from "@/components/brand-logo"

/* ── Brand SVG icons ─────────────────────────────────────── */
function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="white" aria-hidden className={className}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2.09-3.18V9.01a6.34 6.34 0 1 0 5.54 6.29V8.69a8.18 8.18 0 0 0 4.79 1.54V6.79c-.35 0-.69-.03-1.02-.1Z" />
    </svg>
  )
}
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" aria-hidden className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="white" stroke="none" />
    </svg>
  )
}
function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="white" aria-hidden className={className}>
      <path d="M23.5 6.19a3 3 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3 3 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3 3 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3 3 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z" />
    </svg>
  )
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="white" aria-hidden className={className}>
      <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07Z" />
    </svg>
  )
}

const PLATFORMS = [
  { name: "TikTok", Icon: TikTokIcon, tone: "bg-purple-500" },
  { name: "Instagram", Icon: InstagramIcon, tone: "bg-orange-500" },
  { name: "YouTube", Icon: YouTubeIcon, tone: "bg-brand" },
  { name: "Facebook", Icon: FacebookIcon, tone: "bg-blue-600" },
]

/* What "Media Forge" actually does, step by step — shown as an
   always-open dropdown hanging off the Media Forge card so the
   user can see every action the app performs. */
const FORGE_STEPS = [
  { label: "Video Downloader", detail: "Pulls clips without  watermarks in full  quality", Icon: Download },
  { label: "Uniquify", detail: "Evades duplicate filters via metadata & bit-level randomization", Icon: Wand2 },
  { label: "Browser Fingerprints", detail: "Zero-leak device spoofing to evade chain bans", Icon: Fingerprint },
  { label: "Proxy Manager", detail: "Assigns clean, isolated IPs to keep trust scores high", Icon: Globe },
]

/* ── Step badge ──────────────────────────────────────────── */
function StepBadge({ n }: { n: number }) {
  return (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand font-mono text-sm font-bold text-background">
      {n}
    </span>
  )
}

/* ── Bent (curved) animated connector ────────────────────── */
function BentConnector({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`absolute inset-0 h-full w-full overflow-visible ${className}`}
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        d={d}
        fill="none"
        stroke="var(--brand)"
        strokeWidth="1.5"
        strokeDasharray="5 6"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        opacity="0.75"
        style={{ animation: "mf-dash 1.2s linear infinite" }}
      />
    </svg>
  )
}

/* ── Straight vertical connector (flow between stacked cards) ── */
function VLine({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 2 24" className={`w-0.5 overflow-visible ${className}`} preserveAspectRatio="none" aria-hidden>
      <line
        x1="1"
        y1="0"
        x2="1"
        y2="24"
        stroke="var(--brand)"
        strokeWidth="1.5"
        strokeDasharray="5 6"
        strokeLinecap="round"
        opacity="0.7"
        style={{ animation: "mf-dash 1.2s linear infinite" }}
      />
    </svg>
  )
}

/* ── Dropdown connector: ties "Forge your media" to Media Forge ── */
function DropdownConnector() {
  return (
    <div className="flex justify-center" aria-hidden>
      <ChevronDown className="-my-1 size-4 text-brand/70" />
    </div>
  )
}

/* ── Reusable card ───────────────────────────────────────── */
function PipeCard({
  step,
  icon: Icon,
  title,
  subtitle,
  primary = false,
  useLogo = false,
}: {
  step?: number
  icon?: ComponentType<{ className?: string }>
  title: string
  subtitle?: string
  primary?: boolean
  useLogo?: boolean
}) {
  return (
    <div
      className={`relative flex w-full items-center gap-4 rounded-xl border p-5 ${
        primary ? "border-brand/60 bg-brand/10 ring-1 ring-brand/20" : "border-border bg-surface"
      }`}
    >
      {step !== undefined && (
        <div className="absolute -right-2.5 -top-2.5 z-10">
          <StepBadge n={step} />
        </div>
      )}
      <div
        className={`flex size-12 shrink-0 items-center justify-center rounded-lg ${
          primary ? "bg-brand/20" : "bg-surface-raised"
        }`}
      >
        {useLogo ? (
          <BrandMark size={40} />
        ) : Icon ? (
          <Icon className={`size-6 ${primary ? "text-brand" : "text-ink-secondary"}`} />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-base font-bold text-ink-emphasis">{title}</span>
        {subtitle && <span className="font-mono text-xs leading-relaxed text-ink-muted">{subtitle}</span>}
      </div>
    </div>
  )
}

/* ── "Forge your media" table — the always-open dropdown of
      everything Media Forge does, hanging off the Media Forge card ── */
function ForgeStepsTable() {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-brand/30 bg-surface">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <span className="text-sm font-bold text-ink-emphasis">Forge your media</span>
        <span className="font-mono text-xs text-ink-muted">4 steps</span>
      </div>
      <div className="divide-y divide-border">
        {FORGE_STEPS.map(({ label, detail, Icon }) => (
          <div key={label} className="flex items-center gap-3 px-5 py-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-raised">
              <Icon className="size-4 text-brand" />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="text-sm font-semibold text-ink-emphasis">{label}</span>
              <span className="font-mono text-xs text-ink-muted">{detail}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Social Networks card ────────────────────────────────── */
function SocialCard() {
  return (
    <div className="w-full rounded-xl border border-border bg-surface p-5">
      <span className="mb-3 block text-center text-sm font-bold text-ink-emphasis">Social Networks</span>
      <div className="flex flex-col gap-2">
        {PLATFORMS.map(({ name, Icon, tone }) => (
          <div 
            key={name} 
            className={`${tone} flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-white`}
          >
            <Icon className="size-4 shrink-0" />
            <span className="text-sm font-bold">{name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Main section ────────────────────────────────────────── */
export function ModelHub() {
  return (
      <section id="how-it-works" className="relative overflow-hidden pt-32 pb-16 md:pt-48 md:pb-24">
      <div className="bg-grid-field absolute inset-0 opacity-40 [mask-image:radial-gradient(80%_60%_at_50%_40%,black,transparent)]" />

      <div className="container relative mx-auto px-4 md:px-6">
        {/* heading */}
        <div className="mb-14 text-center">
          <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-widest text-brand">How it works</p>
          <h2 className="text-balance text-4xl font-extrabold tracking-tight text-ink-emphasis md:text-5xl">
            Automate the grind. Multiply your reach.
          </h2>
          <p className="mx-auto mt-4 max-w-3xl text-pretty font-mono text-base leading-relaxed text-ink-secondary">
            Automate the entire pipeline in one click. Media Forge scrapes the content, completely bypasses duplicate filters with bit-level edits, and securely blasts your videos to every connected account.
          </p>
        </div>

        {/* ── DESKTOP: wide 5-column flow ── */}
        <div className="mx-auto hidden max-w-6xl grid-cols-[minmax(0,230px)_72px_minmax(0,1fr)_72px_minmax(0,240px)] items-stretch md:grid">
          {/* Col 1 — Your PC (vertically centered) */}
          <div className="flex items-center">
            <PipeCard step={1} icon={Laptop} title="Your PC" subtitle="Target URLs or local media files" />
          </div>

          {/* Col 2 — bent connector: PC → Media Forge (up) */}
          <div className="relative">
            <BentConnector d="M0,50 C55,50 45,11 100,11" />
          </div>

          {/* Col 3 — engine: Media Forge + its dropdown of steps */}
          <div className="flex flex-col gap-1">
            <PipeCard step={2} useLogo title="Media Forge" subtitle="All-in-One Toolkit" primary />
            <DropdownConnector />
            <ForgeStepsTable />
          </div>

          {/* Col 4 — bent connector: table → Queue + Upload (up) */}
          <div className="relative">
            <BentConnector d="M0,68 C55,68 45,11 100,11" />
          </div>

          {/* Col 5 — publish */}
          <div className="flex flex-col gap-3">
            <PipeCard step={3} icon={Send} title="Queue + Upload" subtitle="Smart scheduling" />
            <div className="flex justify-center">
              <VLine className="h-5" />
            </div>
            <SocialCard />
          </div>
        </div>

        {/* ── MOBILE: vertical stack ── */}
        <div className="flex flex-col items-center md:hidden">
          <div className="w-full max-w-xs">
            <PipeCard step={1} icon={Laptop} title="Your PC" subtitle="Target URLs or local media files" />
          </div>
          <VLine className="h-5" />
          <div className="w-full max-w-xs">
            <PipeCard step={2} useLogo title="Media Forge" subtitle="All-in-One Toolkit" primary />
          </div>
          <DropdownConnector />
          <div className="w-full max-w-xs">
            <ForgeStepsTable />
          </div>
          <VLine className="h-5" />
          <div className="w-full max-w-xs">
            <PipeCard step={3} icon={Send} title="Queue + Upload" subtitle="Staggered scheduling" />
          </div>
          <VLine className="h-5" />
          <div className="w-full max-w-xs">
            <SocialCard />
          </div>
        </div>
      </div>
    </section>
  )
}