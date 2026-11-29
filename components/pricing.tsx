"use client"

import { useState } from "react"
import { BorderBeam } from "border-beam"
import { Check, Loader2 } from "lucide-react"
import { PLANS } from "@/lib/plans"
import { cn } from "@/lib/utils"

export function Pricing() {
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleSubscribe(planId: string) {
    setError(null)
    setLoadingId(planId)
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = "/sign-in?redirect=/#pricing"
          return
        }
        throw new Error(data.error ?? "Could not start checkout.")
      }
      if (data.url) {
        window.location.href = data.url
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <section id="pricing" className="relative overflow-hidden px-4 pb-24 pt-20 md:pt-28">
      <div className="bg-dot-field absolute inset-0 opacity-50 [mask-image:radial-gradient(80%_70%_at_50%_30%,black,transparent)]" />
      <div className="container relative mx-auto max-w-6xl">
        <div className="mb-14 text-center">
          <h2 className="text-balance text-4xl font-black tracking-tight text-ink-emphasis md:text-6xl">
            Choose your plan.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl font-mono text-base text-ink-secondary md:text-lg">
            Pick the tier that matches your scale. Upgrade or cancel anytime — your distribution engine grows with you.
          </p>
        </div>

        {error && (
          <p className="mb-6 text-center font-mono text-sm text-brand" role="alert">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PLANS.map((plan) => {
            const card = (
            <div
              key={plan.id}
              className={cn(
                "flex h-full flex-col rounded-2xl border bg-surface-raised p-8 transition-colors",
                plan.featured
                  ? "border-brand/50 ring-1 ring-brand/30 md:shadow-2xl md:shadow-black/40"
                  : "border-line",
              )}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-ink-emphasis">{plan.name}</h3>
                {plan.featured && (
                  <span className="rounded-md border border-brand/30 bg-brand/10 px-2 py-1 font-mono text-xs text-brand">
                    Most popular
                  </span>
                )}
              </div>

              <div className="mt-6 flex items-end gap-2">
                <span className="text-5xl font-black tracking-tight text-ink-emphasis">{plan.price}</span>
                <span className="mb-2 font-mono text-sm text-ink-muted">/mo</span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink-muted">{plan.tagline}</p>

              <button
                type="button"
                onClick={() => handleSubscribe(plan.id)}
                disabled={loadingId !== null}
                className={cn(
                  "mt-8 flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold transition-colors disabled:opacity-60",
                  plan.featured
                    ? "bg-brand text-primary-foreground hover:bg-brand/90"
                    : "bg-ink-emphasis text-primary-foreground hover:bg-ink-primary",
                )}
              >
                {loadingId === plan.id && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                {loadingId === plan.id ? "Redirecting..." : `Get ${plan.name}`}
              </button>

              <ul className="mt-8 flex flex-col gap-3 border-t border-line pt-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
                      <Check className="size-3.5" />
                    </span>
                    <span className="text-sm text-ink-primary">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            )
            // Featured plan: a warm halo that breathes around the card (border-beam, libraries.dev).
            return plan.featured ? (
              <BorderBeam key={plan.id} size="pulse-outside" colorVariant="sunset" theme="dark" className="md:-translate-y-3">
                {card}
              </BorderBeam>
            ) : (
              card
            )
          })}
        </div>

        <p className="mt-10 text-center font-mono text-xs text-ink-muted">
          Secure checkout by Stripe. 7-day money-back guarantee on all plans.
        </p>
      </div>
    </section>
  )
}