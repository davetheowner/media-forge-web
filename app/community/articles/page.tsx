import { headers } from "next/headers"
import { BookOpen } from "lucide-react"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { CommunityPaywall } from "@/components/community-paywall"
import { NewDiscussionForm } from "@/components/new-discussion-form"
import { ForumTopbar } from "@/components/forum/forum-topbar"
import { ForumSidebar } from "@/components/forum/forum-sidebar"
import { RightRail } from "@/components/forum/right-rail"
import { ViewTabs } from "@/components/forum/view-tabs"
import { ArticleCard } from "@/components/forum/article-card"
import { canModerate } from "@/lib/forum"
import { getArticles, getCategoryCounts, getTopMembers, getHotTopics } from "@/lib/forum-queries"

export const dynamic = "force-dynamic"

export default async function ArticlesPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return <CommunityPaywall signedIn={false} />

  const [dbUser] = await db
    .select({
      id: userTable.id,
      name: userTable.name,
      image: userTable.image,
      role: userTable.role,
      hasSubscription: userTable.hasSubscription,
    })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)

  if (!dbUser?.hasSubscription && !canModerate(dbUser?.role)) return <CommunityPaywall signedIn={true} />

  const [articles, counts, topMembers, hot] = await Promise.all([
    getArticles(),
    getCategoryCounts(),
    getTopMembers(),
    getHotTopics(),
  ])

  const canWriteArticles = canModerate(dbUser.role)

  return (
    <main className="grid-bg min-h-svh px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <ForumTopbar user={{ name: dbUser.name, image: dbUser.image, role: dbUser.role }} unread={0} />

        <header className="mb-6 mt-8">
          <h1 className="font-display text-4xl font-semibold text-ink-emphasis text-balance">Mentor knowledge base</h1>
          <p className="mt-2 font-mono text-sm text-ink-secondary">
            In-depth playbooks and guides published by Media Forge mentors.
          </p>
        </header>

        <div className="mb-6">
          <ViewTabs active="articles" />
        </div>

        <div className="flex flex-col gap-8 lg:flex-row">
          <ForumSidebar
            counts={counts}
            activeCategory={null}
            topMembers={topMembers}
            newDiscussionSlot={
              canWriteArticles ? (
                <NewDiscussionForm role={dbUser.role} articleMode label="Publish article" />
              ) : null
            }
          />

          <section className="min-w-0 flex-1">
            {articles.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-surface p-12 text-center">
                <BookOpen className="mx-auto h-8 w-8 text-ink-muted" />
                <p className="mt-4 font-mono text-sm text-ink-secondary">
                  No articles published yet. Mentors can share the first playbook.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {articles.map((a) => (
                  <ArticleCard key={a.id} a={a} />
                ))}
              </div>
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
