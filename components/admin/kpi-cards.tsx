import { CreditCard, Users, DollarSign, RotateCcw } from "lucide-react"
import type { LucideIcon } from "lucide-react"

interface Kpi {
  label: string
  value: string
  icon: LucideIcon
  accent: string
}

export function KpiCards({
  activeSubscriptions,
  totalUsers,
  estimatedIncome,
  refunds,
}: {
  activeSubscriptions: number
  totalUsers: number
  estimatedIncome: number
  refunds: number
}) {
  const kpis: Kpi[] = [
    {
      label: "Active subscriptions",
      value: activeSubscriptions.toLocaleString(),
      icon: CreditCard,
      accent: "text-emerald-400",
    },
    {
      label: "Total users",
      value: totalUsers.toLocaleString(),
      icon: Users,
      accent: "text-sky-400",
    },
    {
      label: "Estimated income",
      value: `$${estimatedIncome.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: DollarSign,
      accent: "text-amber-400",
    },
    {
      label: "Refunds",
      value: refunds.toLocaleString(),
      icon: RotateCcw,
      accent: "text-brand",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {kpis.map((kpi) => (
        <div key={kpi.label} className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-ink-secondary">{kpi.label}</span>
            <kpi.icon className={`h-4 w-4 ${kpi.accent}`} aria-hidden="true" />
          </div>
          <p className="mt-6 font-display text-4xl font-semibold text-ink-emphasis">{kpi.value}</p>
        </div>
      ))}
    </div>
  )
}
