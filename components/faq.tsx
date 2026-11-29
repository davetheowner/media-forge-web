"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"

const FAQS = [
  {
    q: "How does Media Forge avoid bans across so many accounts?",
    a: "Every account runs inside its own isolated browser profile with a unique fingerprint — separate device, timezone, fonts, and canvas signature — plus its own dedicated proxy. Platforms see each account as a distinct person on a distinct device, so they're never linked together.",
  },
  {
    q: "Which platforms are supported?",
    a: "At the moment, we officially support 3 main platforms where our engine works flawlessly: TikTok, YouTube Shorts, and Instagram Reels. Other platforms are being prepared for release, with Facebook currently in the active development stage as our next addition.",
  },
  {
    q: "Do I need my own proxies?",
    a: "Not necessarily. You can absolutely use your real device with your actual IP address or a standard VPN connection. However, for managing multiple accounts at scale, we highly recommend using your own proxies. Media Forge lets you assign a dedicated residential or mobile proxy to each profile so accounts always log in from a consistent, clean IP. You can bring proxies from any provider.",
  },
  {
    q: "Is there a limit on how many accounts I can run?",
    a: "Account limits depend on your active plan. The Lite version supports up to 10 accounts, and the Pro version allows up to 50. For absolute scale, our Max tier currently has no account limits—you are only restricted by your own machine resources and available proxies.",
  },
  {
  q: "Do I need to keep my computer turned on for scheduled posts?",
  a: "Yes. Because Media Forge is a secure desktop application that runs locally to protect your data and proxies, your machine must be powered on and connected to the internet for the scheduler to execute tasks."
  },
  {
  q: "Will the visual quality of my videos drop after processing?",
  a: "Not at all. Our engine alters the underlying digital fingerprint, metadata, and applies micro-adjustments that make the file 100% unique to AI detectors without degrading the visual or audio experience for your viewers."
  },
  {
    q: "Is this a subscription?",
    a: "Yes. Media Forge is a monthly subscription starting at $29/mo for the Lite plan. You can upgrade, downgrade, or cancel at any time — there are no contracts and no per-account charges.",
  },
  {
  q: "Does Media Forge generate the video content for me?",
  a: "No. Media Forge is a mass-distribution and AI-bypass powerhouse. You provide the raw videos, and we handle the uniqueization, proxy routing, and automated batch uploading."
  },
  {
    q: "Can I schedule posts in advance?",
    a: "Yes. You can queue weeks of content across hundreds of accounts at once, and Media Forge automatically staggers the post times so activity looks organic rather than automated.",
  },
  {
  q: "Do you offer a free trial or money-back guarantee?",
  a: "Because of the high infrastructure costs associated with evading AI detection, we do not offer full free trials. However, we do have a strict 7-day refund policy if the software doesn't function as advertised on your machine."
  },
]

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section id="faq" className="relative py-16 md:py-24">
      <div className="container mx-auto max-w-3xl px-4 md:px-6">
        <div className="mb-12 text-center">
          <h2 className="text-balance text-4xl font-extrabold tracking-tight text-ink-emphasis md:text-5xl">
            Frequently asked questions
          </h2>
          <p className="mt-4 font-mono text-base text-ink-secondary">Everything you need to know before you forge.</p>
        </div>

        <div className="flex flex-col gap-3">
          {FAQS.map((item, i) => {
            const isOpen = i === open
            return (
              <div
                key={item.q}
                className={cn(
                  "overflow-hidden rounded-2xl border bg-surface transition-colors",
                  isOpen ? "border-brand/40" : "border-border",
                )}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="text-base font-semibold text-ink-emphasis md:text-lg">{item.q}</span>
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
                      isOpen ? "rotate-45 border-brand/50 bg-brand/15 text-brand" : "border-border text-ink-secondary",
                    )}
                  >
                    <Plus className="size-4" />
                  </span>
                </button>
                <div
                  className={cn(
                    "grid transition-all duration-300 ease-out",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="px-6 pb-5 font-mono text-sm leading-relaxed text-ink-secondary">{item.a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
