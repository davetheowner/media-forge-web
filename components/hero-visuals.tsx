"use client"

import dynamic from "next/dynamic"

// Both hero canvases are client-only; load them after the page is interactive.
export const HeroLiquidLazy = dynamic(() => import("@/components/hero-liquid").then((m) => m.HeroLiquid), {
  ssr: false,
})
export const HeroGlobeLazy = dynamic(() => import("@/components/hero-globe").then((m) => m.HeroGlobe), {
  ssr: false,
})
