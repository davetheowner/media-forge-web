import { Users, Network, GraduationCap, Lock, ArrowRight } from "lucide-react"
import Link from "next/link"

const PERKS = [
  {
    icon: Network,
    title: "Connections that compound",
    desc: "Meet agencies and creators working in your exact niche. The right intro can be worth more than any tool.",
  },
  {
    icon: GraduationCap,
    title: "Knowledge worth years",
    desc: "Stop guessing. Get access to proven playbooks, automation workflows, and answers people spent years perfecting.",
  },
  {
    icon: Users,
    title: "A room full of insiders",
    desc: "Ask questions, troubleshoot account issues, and stay ahead of platform changes with people who do this professionally.",
  },
]

export function CommunitySection() {
  return (
    <section id="features" className="relative pt-24 pb-16 md:pt-36 md:pb-24">
      <div className="container mx-auto px-4 md:px-6">
        
        {/* --- НОВЫЙ БЛОК ЗАГОЛОВКА --- */}
        <div className="mb-12 flex flex-col items-center text-center">
          <h2 className="text-4xl font-extrabold tracking-tight text-ink-emphasis md:text-5xl">
            Join the secret room
          </h2>
          <p className="mt-4 font-mono text-sm text-ink-secondary">
            Network with top creators and scale your profits together.
          </p>
        </div>
        {/* ------------------------------ */}

        <div className="relative overflow-hidden rounded-3xl border border-border bg-surface">
          <div className="bg-grid-field absolute inset-0 opacity-60" />

          <div className="relative grid grid-cols-1 gap-10 p-8 md:p-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            {/* Left: pitch */}
            <div className="flex flex-col">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-brand/40 bg-brand/10 px-3 py-1 font-mono text-xs uppercase tracking-wider text-brand">
                <Lock className="size-3.5" />
                Included with every plan
              </span>
              <h2 className="mt-2 text-balance text-4xl font-extrabold tracking-tight text-ink-emphasis md:text-5xl">
                A community that pays for itself
              </h2>

              <p className="mt-4 max-w-lg leading-relaxed text-ink-secondary">
                Your subscription isn&apos;t just software — it&apos;s a seat inside a private community of people who
                work in the exact same industry as you. It&apos;s the fastest way to build real connections and absorb
                the insider knowledge that saves you thousands of dollars in costly mistakes. Don&apos;t pay the price
                of trial-and-error when you can get the answers from day one.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/community"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
                >
                  Explore the community
                  <ArrowRight className="size-4" />
                </Link>
                <span className="font-mono text-xs text-ink-muted">Unlocked the moment you subscribe</span>
              </div>
            </div>

            {/* Right: perks */}
            <div className="flex flex-col gap-4">
              {PERKS.map((perk) => {
                const Icon = perk.icon
                return (
                  <div
                    key={perk.title}
                    className="flex items-start gap-4 rounded-2xl border border-border bg-surface-raised p-5"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand/15 text-brand">
                      <Icon className="size-5" />
                    </span>
                    <span>
                      <span className="block text-lg font-bold text-ink-emphasis">{perk.title}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-ink-secondary">{perk.desc}</span>
                    </span>
                  </div>
                )
              })}

              <div className="flex items-center justify-between rounded-2xl border border-brand/30 bg-brand/5 px-5 py-4">
                <span className="font-mono text-sm text-ink-secondary">Years of expertise, one subscription</span>
                <span className="font-mono text-sm font-bold text-brand">from $29/mo</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}