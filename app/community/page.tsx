import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { MessageSquare } from "lucide-react"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { CommunityPaywall } from "@/components/community-paywall"
import { NewDiscussionForm } from "@/components/new-discussion-form"
import { ForumTopbar } from "@/components/forum/forum-topbar"
import { ForumSidebar } from "@/components/forum/forum-sidebar"
import { RightRail } from "@/components/forum/right-rail"
import { SortTabs } from "@/components/forum/sort-tabs"
import { ViewTabs } from "@/components/forum/view-tabs"
import { DiscussionCard } from "@/components/forum/discussion-card"
import { categoryBySlug, canModerate } from "@/lib/forum"
import { getDiscussions, getCategoryCounts, getTopMembers, getHotTopics } from "@/lib/forum-queries"

export const dynamic = "force-dynamic"

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string }>
}) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return <CommunityPaywall signedIn={false} />

  const [dbUser] = await db
    .select({
      id: userTable.id,
      name: userTable.name,
      image: userTable.image,
      role: userTable.role,
      hasSubscription: userTable.hasSubscription,
      username: userTable.username,
    })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)

  if (dbUser && !dbUser.username) {
    redirect("/onboarding/username?redirect=/community")
  }

  if (!dbUser?.hasSubscription && !canModerate(dbUser?.role)) return <CommunityPaywall signedIn={true} />

  const { category = "", sort = "new" } = await searchParams
  const activeCategory = category && categoryBySlug(category) ? category : null
  const catDef = activeCategory ? categoryBySlug(activeCategory) : null

  const [discussions, counts, topMembers, hot] = await Promise.all([
    getDiscussions({ category: activeCategory, sort }),
    getCategoryCounts(),
    getTopMembers(),
    getHotTopics(),
  ])

  return (
    <main className="grid-bg min-h-svh px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <ForumTopbar user={{ name: dbUser.name, image: dbUser.image, role: dbUser.role }} unread={0} />

        <header className="mb-6 mt-8">
          <h1 className="font-display text-4xl font-semibold text-ink-emphasis text-balance">Operators community</h1>
          <p className="mt-2 font-mono text-sm text-ink-secondary">
            Trade tactics, ask questions, and learn from operators dominating social traffic.
          </p>
        </header>

        <div className="mb-6">
          <ViewTabs active="discussions" />
        </div>

        <div className="flex flex-col gap-8 lg:flex-row">
          <ForumSidebar
            counts={counts}
            activeCategory={activeCategory}
            topMembers={topMembers}
            newDiscussionSlot={<NewDiscussionForm role={dbUser.role} defaultCategory={activeCategory ?? "general"} />}
          />

          <section className="min-w-0 flex-1">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink-emphasis">
                  {catDef ? catDef.label : "All topics"}
                </h2>
                <p className="font-mono text-xs text-ink-muted">{discussions.length} topics</p>
              </div>
              <SortTabs />
            </div>

            {discussions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-surface p-12 text-center">
                <MessageSquare className="mx-auto h-8 w-8 text-ink-muted" />
                <p className="mt-4 font-mono text-sm text-ink-secondary">
                  No topics here yet. Be the first to start one.
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {discussions.map((d) => (
                  <DiscussionCard key={d.id} d={d} />
                ))}
              </ul>
            )}
          </section>

          <div className="forum-right-rail hidden w-72 shrink-0 xl:block transition-all">
            <div className="sticky top-8">
              <RightRail hot={hot} />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
