// Shared, client-safe forum metadata: categories, roles, badges, reputation levels.
// No server-only imports here so both server and client components can use it.

export type ForumRole = "owner" | "admin" | "mentor" | "moderator" | "user"

export interface CategoryDef {
  slug: string
  label: string
  icon: string
  /** Only staff (admin/owner/moderator) may create threads here. */
  staffOnly?: boolean
  /** This category holds mentor articles rather than discussions. */
  articles?: boolean
}

export const CATEGORIES: CategoryDef[] = [
  { slug: "announcements", label: "Announcements", icon: "Megaphone", staffOnly: true },
  { slug: "learning", label: "Learning", icon: "GraduationCap", articles: true },
  { slug: "general", label: "General discussion", icon: "MessageSquare" },
  { slug: "qa", label: "Q&A", icon: "HelpCircle" },
  { slug: "fingerprint", label: "Fingerprint & Proxies", icon: "Fingerprint" },
  { slug: "uniqueization", label: "Video uniqueization", icon: "Clapperboard" },
  { slug: "cases", label: "Cases & funnels", icon: "TrendingUp" },
  { slug: "feedback", label: "Ideas & feedback", icon: "Lightbulb" },
  { slug: "offtopic", label: "Off-topic", icon: "Trash2" },
]

export function categoryBySlug(slug: string): CategoryDef | undefined {
  return CATEGORIES.find((c) => c.slug === slug)
}

export function categoryLabel(slug: string): string {
  return categoryBySlug(slug)?.label ?? "General discussion"
}

export const STAFF_ROLES: ForumRole[] = ["owner", "admin", "moderator"]

/** Can this role moderate content (pin, delete any post, mark solved, edit any)? */
export function canModerate(role: string | null | undefined): boolean {
  return role === "owner" || role === "admin" || role === "moderator" || role === "mentor"
}

/** Full moderation (delete/pin) — mentors are content authors, not full mods. */
export function canManage(role: string | null | undefined): boolean {
  return role === "owner" || role === "admin" || role === "moderator"
}

export function canPostInCategory(role: string | null | undefined, category: string): boolean {
  const def = categoryBySlug(category)
  if (def?.staffOnly) return canManage(role)
  return true
}

export interface RoleMeta {
  label: string | null
  /** tailwind classes for the avatar fill */
  avatar: string
  /** tailwind classes for the text badge */
  badge: string | null
  /** lucide icon name for the badge, if any */
  icon: string | null
}

export function roleMeta(role: string | null | undefined): RoleMeta {
  switch (role) {
    case "owner":
    case "admin":
      return {
        label: "Admin",
        avatar: "bg-brand text-brand-foreground",
        badge: "border-brand/40 bg-brand/10 text-brand",
        icon: "Crown",
      }
    case "mentor":
      return {
        label: "Mentor",
        avatar: "bg-amber-500 text-black",
        badge: "border-amber-500/40 bg-amber-500/10 text-amber-400",
        icon: "BadgeCheck",
      }
    case "moderator":
      return {
        label: "Mod",
        avatar: "bg-sky-500 text-black",
        badge: "border-sky-500/40 bg-sky-500/10 text-sky-400",
        icon: "Shield",
      }
    default:
      return {
        label: null,
        avatar: "bg-surface-raised text-ink-secondary ring-1 ring-border",
        badge: null,
        icon: null,
      }
  }
}

export interface LevelMeta {
  label: string
  className: string
  min: number
}

export const LEVELS: LevelMeta[] = [
  { label: "Newcomer", className: "text-ink-muted", min: 0 },
  { label: "Active", className: "text-emerald-400", min: 50 },
  { label: "Trusted", className: "text-sky-400", min: 200 },
  { label: "Expert", className: "text-amber-400", min: 500 },
]

export function levelFor(reputation: number): LevelMeta {
  let current = LEVELS[0]
  for (const lvl of LEVELS) {
    if (reputation >= lvl.min) current = lvl
  }
  return current
}

/** Members who joined within the last 7 days are flagged "New". */
export function isNewMember(createdAt: Date | string): boolean {
  const t = new Date(createdAt).getTime()
  return Date.now() - t < 7 * 24 * 60 * 60 * 1000
}

export const REACTION_EMOJIS = ["👍", "🔥", "💯", "❤️"] as const
export const ARTICLE_REACTION_EMOJIS = ["👍", "🔥"] as const

export function initials(name: string | null | undefined): string {
  return (name ?? "MF")
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function timeAgo(date: Date | string): string {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  if (s < 60) return "just now"
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d < 30) return `${d}d ago`
  const mo = Math.floor(d / 30)
  return `${mo}mo ago`
}
