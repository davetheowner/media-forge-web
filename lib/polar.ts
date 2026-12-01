import "server-only"
import { createPolar } from "@polar-sh/sdk/2026-10"
import type { PlanId } from "@/lib/plans"

const accessToken = process.env.POLAR_ACCESS_TOKEN

/** POLAR_SERVER=sandbox for testing with a sandbox token; production otherwise. */
export const polar = accessToken
  ? createPolar({
      accessToken,
      environment: process.env.POLAR_SERVER === "sandbox" ? "sandbox" : "production",
    })
  : null

/** Polar product id for each plan, from the Polar dashboard (monthly subscription products). */
const PRODUCT_IDS: Record<PlanId, string | undefined> = {
  lite: process.env.POLAR_PRODUCT_LITE,
  pro: process.env.POLAR_PRODUCT_PRO,
  max: process.env.POLAR_PRODUCT_MAX,
}

export function productIdFor(planId: PlanId): string | undefined {
  return PRODUCT_IDS[planId] || undefined
}

export function planForProduct(productId: string): PlanId | undefined {
  return (Object.keys(PRODUCT_IDS) as PlanId[]).find((id) => PRODUCT_IDS[id] === productId)
}

/** Site origin for redirects back from Polar. */
export function siteOrigin(fallback: string): string {
  return process.env.BETTER_AUTH_URL?.replace(/\/+$/, "") || fallback
}
