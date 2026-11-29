import Link from "next/link"
import { notFound } from "next/navigation"
import { headers } from "next/headers"
import { ArrowLeft, MessageSquare, MessagesSquare, Star, Calendar, BookOpen } from "lucide-react"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { CommunityPaywall } from "@/components/community-paywall"
import { RoleAvatar, RoleBadge, LevelBadge } from "@/components/forum/role-badge"
import { getUserProfile } from "@/lib/forum-queries"
import { canModerate, categoryLabel, levelFor, timeAgo } from "@/lib/forum"

export const dynamic = "force-dynamic"

export default async function CommunityProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return <CommunityPaywall signedIn={false} />

  const [viewer] = await db
    .select({ hasSubscription: userTable.hasSubscription, role: userTable.role })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)
  if (!viewer?.hasSubscription && !canModerate(viewer?.role)) return <CommunityPaywall signedIn={true} />

  const { id } = await params
  const profile = await getUserProfile(id)
  if (!profile) notFound()

  const level = levelFor(profile.reputation)
  const nextLevel = [50, 200, 500].find((m) => m > profile.reputation)
  const progress = nextLevel ? Math.min(100, Math.round((profile.reputation / nextLevel) * 100)) : 100

  const stats = [
    { label: "Reputation", value: profile.reputation, icon: Star },
    { label: "Discussions", value: profile.posts, icon: MessageSquare },
    { label: "Replies", value: profile.replies, icon: MessagesSquare },
  ]

  return (
    <main className="grid-bg min-h-svh px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/community"
          className="mb-6 inline-flex items-center gap-2 font-mono text-sm text-ink-secondary transition-colors hover:text-ink-emphasis"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to community
        </Link>

        <section className="rounded-2xl border border-line bg-surface-raised p-6 sm:p-8">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:text-left">
            <RoleAvatar name={profile.name} image={profile.image} role={profile.role} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <h1 className="font-display text-2xl font-semibold text-ink-emphasis">{profile.name}</h1>
                <RoleBadge role={profile.role} />
                <LevelBadge reputation={profile.reputation} />
              </div>
              {profile.username && (
                <p className="mt-1 font-mono text-sm text-ink-muted">@{profile.username}</p>
              )}
              {profile.bio && <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{profile.bio}</p>}
              <p className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted">
                <Calendar className="h-3.5 w-3.5" />
                Joined {timeAgo(profile.createdAt)}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-line bg-surface p-4 text-center">
                <s.icon className="mx-auto h-4 w-4 text-brand" />
                <p className="mt-2 font-display text-xl font-semibold text-ink-emphasis">{s.value}</p>
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between font-mono text-xs">
              <span className={level.className}>{level.label}</span>
              {nextLevel ? (
                <span className="text-ink-muted">
                  {profile.reputation}/{nextLevel} to next level
                </span>
              ) : (
                <span className="text-ink-muted">Max level reached</span>
              )}
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
              <div className="h-full rounded-full bg-brand" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="mb-4 font-display text-lg font-semibold text-ink-emphasis">Recent posts</h2>
          {profile.recent.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line bg-surface p-8 text-center font-mono text-sm text-ink-muted">
              No posts yet.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {profile.recent.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/community/${r.id}`}
                    className="flex items-center gap-3 rounded-xl border border-line bg-surface-raised px-4 py-3 transition-colors hover:border-brand/40"
                  >
                    {r.kind === "article" ? (
                      <BookOpen className="h-4 w-4 shrink-0 text-amber-400" />
                    ) : (
                      <MessageSquare className="h-4 w-4 shrink-0 text-ink-muted" />
                    )}
                    <span className="min-w-0 flex-1 truncate font-mono text-sm text-ink-emphasis">{r.title}</span>
                    <span className="shrink-0 rounded-md border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
                      {categoryLabel(r.category)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
