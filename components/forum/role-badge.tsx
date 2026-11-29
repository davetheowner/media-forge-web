import { Crown, BadgeCheck, Shield } from "lucide-react"
import { cn } from "@/lib/utils"
import { roleMeta, levelFor, isNewMember, initials, type ForumRole } from "@/lib/forum"

const ICONS = { Crown, BadgeCheck, Shield } as const

export function RoleAvatar({
  name,
  image,
  role,
  size = "md",
}: {
  name: string | null
  image?: string | null
  role: string | null
  size?: "sm" | "md" | "lg"
}) {
  const meta = roleMeta(role)
  const dims = size === "lg" ? "h-12 w-12 text-sm" : size === "sm" ? "h-6 w-6 text-[10px]" : "h-9 w-9 text-xs"
  return (
    <span
      className={cn("grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold", dims, meta.avatar)}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image || "/placeholder.svg"} alt="" className="h-full w-full object-cover" />
      ) : (
        initials(name)
      )}
    </span>
  )
}

export function RoleBadge({ role }: { role: string | null }) {
  const meta = roleMeta(role)
  if (!meta.label || !meta.badge) return null
  const Icon = meta.icon ? ICONS[meta.icon as keyof typeof ICONS] : null
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider",
        meta.badge,
      )}
    >
      {Icon ? <Icon className="h-3 w-3" /> : null}
      {meta.label}
    </span>
  )
}

/** Small "New" tag for members who joined within 7 days. */
export function NewMemberBadge({ createdAt }: { createdAt: Date | string | null }) {
  if (!createdAt || !isNewMember(createdAt)) return null
  return (
    <span className="rounded-md border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
      New
    </span>
  )
}

/** Verified subscriber dot indicator (shown for members without a staff role). */
export function VerifiedDot({ role, hasSubscription }: { role: string | null; hasSubscription: boolean }) {
  if (roleMeta(role).label) return null
  if (!hasSubscription) return null
  return <span className="h-1.5 w-1.5 rounded-full bg-brand" title="Verified member" aria-label="Verified member" />
}

export function LevelBadge({ reputation }: { reputation: number }) {
  const lvl = levelFor(reputation)
  return <span className={cn("font-mono text-[10px] uppercase tracking-wider", lvl.className)}>{lvl.label}</span>
}

export function Author({
  name,
  role,
  createdAt,
  hasSubscription,
}: {
  name: string | null
  role: string | null
  createdAt?: Date | string | null
  hasSubscription?: boolean
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="font-mono text-sm text-ink-emphasis">{name ?? "Member"}</span>
      <RoleBadge role={role} />
      {createdAt ? <NewMemberBadge createdAt={createdAt} /> : null}
      {hasSubscription !== undefined ? <VerifiedDot role={role} hasSubscription={hasSubscription} /> : null}
    </span>
  )
}

export type { ForumRole }
