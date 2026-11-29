export type PlanId = "lite" | "pro" | "max"

export interface Plan {
  id: PlanId
  name: string
  priceInCents: number
  price: string
  tagline: string
  featured?: boolean
  features: string[]
}

// Source of truth for subscription tiers. Prices are validated server-side.
export const PLANS: Plan[] = [
  {
    id: "lite",
    name: "Lite",
    priceInCents: 2900,
    price: "$29",
    tagline: "For creators getting their distribution engine started.",
    features: [
      "Up to 10 connected accounts",
      "Basic distribution speed",
      "Standard fingerprint profiles",
      "1-click multi-upload",
      "Email support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    priceInCents: 4900,
    price: "$49",
    tagline: "For serious operators scaling across networks.",
    featured: true,
    features: [
      "Up to 50 connected accounts",
      "Priority distribution queues",
      "Anti-detect browser profiles",
      "Proxy rotation & leak protection",
      "Advanced analytics dashboard",
      "Priority email support",
    ],
  },
  {
    id: "max",
    name: "Max",
    priceInCents: 7900,
    price: "$79",
    tagline: "For agencies dominating social traffic at scale.",
    features: [
      "Unlimited connected accounts",
      "Maximum distribution speed",
      "Full hands-off automation",
      "Dedicated proxy pools",
      "Gated community access",
      "24/7 priority support",
    ],
  },
]

export function getPlan(id: string): Plan | undefined {
  return PLANS.find((p) => p.id === id)
}
