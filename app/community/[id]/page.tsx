import Link from "next/link"
import { notFound } from "next/navigation"
import { headers } from "next/headers"
import { ArrowLeft, Eye, MessageSquare, CheckCircle2, Pin } from "lucide-react"
import { asc, eq, sql } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable, communityDiscussion, communityMessage } from "@/lib/db/schema"
import { getReactions } from "@/lib/forum-queries"
import { canManage as canManageRole, canModerate, categoryLabel, timeAgo, REACTION_EMOJIS } from "@/lib/forum"
import { CommunityPaywall } from "@/components/community-paywall"
import { ReplyForm } from "@/components/reply-form"
import { RoleAvatar, Author } from "@/components/forum/role-badge"
import { ReactionsBar } from "@/components/forum/reactions-bar"
import { ThreadActions } from "@/components/forum/thread-actions"
import { ReplyThread, type ReplyNode } from "@/components/forum/reply-thread"

export const dynamic = "force-dynamic"

export default async function ThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return <CommunityPaywall signedIn={false} />

  const [dbUser] = await db
    .select({ hasSubscription: userTable.hasSubscription, role: userTable.role })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)
  const isStaff = canModerate(dbUser?.role)
  if (!dbUser?.hasSubscription && !isStaff) return <CommunityPaywall signedIn={true} />

  const [discussion] = await db
    .select({
      id: communityDiscussion.id,
      title: communityDiscussion.title,
      content: communityDiscussion.content,
      category: communityDiscussion.category,
      kind: communityDiscussion.kind,
      pinned: communityDiscussion.pinned,
      solved: communityDiscussion.solved,
      views: communityDiscussion.views,
      createdAt: communityDiscussion.createdAt,
      authorId: communityDiscussion.userId,
      authorName: userTable.name,
      authorImage: userTable.image,
      authorRole: userTable.role,
      authorCreatedAt: userTable.createdAt,
      authorHasSub: userTable.hasSubscription,
    })
    .from(communityDiscussion)
    .leftJoin(userTable, eq(communityDiscussion.userId, userTable.id))
    .where(eq(communityDiscussion.id, id))
    .limit(1)

  if (!discussion) notFound()

  // Increment view count (best-effort, fire and forget).
  await db
    .update(communityDiscussion)
    .set({ views: sql`${communityDiscussion.views} + 1` })
    .where(eq(communityDiscussion.id, id))

  const messages = await db
    .select({
      id: communityMessage.id,
      content: communityMessage.content,
      parentId: communityMessage.parentId,
      createdAt: communityMessage.createdAt,
      authorId: communityMessage.userId,
      authorName: userTable.name,
      authorImage: userTable.image,
      authorRole: userTable.role,
      authorCreatedAt: userTable.createdAt,
      authorHasSub: userTable.hasSubscription,
    })
    .from(communityMessage)
    .leftJoin(userTable, eq(communityMessage.userId, userTable.id))
    .where(eq(communityMessage.discussionId, id))
    .orderBy(asc(communityMessage.createdAt))

  // Reactions for the thread and each message.
  const messageIds = messages.map((m) => m.id)
  const [threadReactions, messageReactions] = await Promise.all([
    getReactions("discussion", [id], session.user.id),
    getReactions("message", messageIds, session.user.id),
  ])

  // Build a nested reply tree (one level of nesting).
  const nodeMap = new Map<string, ReplyNode>()
  for (const m of messages) {
    nodeMap.set(m.id, {
      id: m.id,
      content: m.content,
      createdAt: m.createdAt,
      authorId: m.authorId,
      authorName: m.authorName,
      authorImage: m.authorImage,
      authorRole: m.authorRole,
      authorCreatedAt: m.authorCreatedAt,
      authorHasSub: m.authorHasSub ?? false,
      reactions: messageReactions.get(m.id) ?? [],
      children: [],
    })
  }
  const roots: ReplyNode[] = []
  for (const m of messages) {
    const node = nodeMap.get(m.id)!
    if (m.parentId && nodeMap.has(m.parentId)) {
      nodeMap.get(m.parentId)!.children.push(node)
    } else {
      roots.push(node)
    }
  }

  const isQa = discussion.category === "qa"
  const isOwner = discussion.authorId === session.user.id
  const canMarkSolved = isOwner || canManageRole(dbUser?.role)
  const canManageThread = canManageRole(dbUser?.role)
  const canDeleteThread = canManageThread || isOwner

  return (
    <main className="grid-bg min-h-svh px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/community"
          className="mb-8 flex items-center gap-2 font-mono text-sm text-ink-secondary transition-colors hover:text-ink-emphasis"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to community
        </Link>

        <article className="rounded-2xl border border-line bg-surface-raised p-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
              {categoryLabel(discussion.category)}
            </span>
            {discussion.pinned && (
              <span className="inline-flex items-center gap-1 rounded-md border border-brand/40 bg-brand/10 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-brand">
                <Pin className="h-3 w-3" /> Pinned
              </span>
            )}
            {discussion.solved && (
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                <CheckCircle2 className="h-3 w-3" /> Solved
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl font-semibold text-ink-emphasis text-balance">{discussion.title}</h1>

          <div className="mt-4 flex items-center gap-3">
            <RoleAvatar name={discussion.authorName} image={discussion.authorImage} role={discussion.authorRole} />
            <div>
              <Author
                name={discussion.authorName}
                role={discussion.authorRole}
                createdAt={discussion.authorCreatedAt}
                hasSubscription={discussion.authorHasSub ?? false}
              />
              <p className="font-mono text-xs text-ink-muted">
                {timeAgo(discussion.createdAt)} · <Eye className="inline h-3 w-3" /> {discussion.views} ·{" "}
                <MessageSquare className="inline h-3 w-3" /> {messages.length}
              </p>
            </div>
          </div>

          <p className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-ink-primary">{discussion.content}</p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <ReactionsBar
              targetType="discussion"
              targetId={discussion.id}
              emojis={REACTION_EMOJIS}
              initial={threadReactions.get(discussion.id) ?? []}
            />
            <ThreadActions
              discussionId={discussion.id}
              isQa={isQa}
              canMarkSolved={canMarkSolved}
              solved={discussion.solved}
              canManage={canManageThread}
              pinned={discussion.pinned}
              canDelete={canDeleteThread}
            />
          </div>
        </article>

        <section className="mt-8">
          <h2 className="mb-4 font-mono text-xs uppercase tracking-wider text-ink-secondary">
            {messages.length} {messages.length === 1 ? "reply" : "replies"}
          </h2>

          <ReplyThread
            nodes={roots}
            discussionId={discussion.id}
            currentUserId={session.user.id}
            canManage={canManageThread}
          />
        </section>

        <div className="mt-8">
          <ReplyForm discussionId={discussion.id} />
        </div>
      </div>
    </main>
  )
}
