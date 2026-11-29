"use client"

import { useEffect, useState } from "react"
import { BorderBeam } from "border-beam"
import { ChevronRight } from "lucide-react"

// Rotate-type beams don't honour reduced motion on their own (libraries.dev docs).
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduced(mq.matches)
    const on = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return reduced
}

/** "Built for scale" pill with a warm light travelling around its border. */
export function HeroBadge() {
  const reduced = usePrefersReducedMotion()
  return (
    <BorderBeam
      size="sm"
      colorVariant="sunset"
      theme="dark"
      strength={0.85}
      active={!reduced}
      style={{ display: "inline-block", borderRadius: 999 }}
    >
      <a
        href="#features"
        className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/60 px-3.5 py-1.5 text-sm text-ink-secondary backdrop-blur-sm transition-colors hover:text-ink-emphasis"
      >
        <span className="size-1.5 rounded-full bg-brand" />
        Built for scale. Invisible to platforms
        <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
      </a>
    </BorderBeam>
  )
}
