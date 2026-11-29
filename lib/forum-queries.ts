import "server-only"
import { and, desc, eq, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { user as userTable, communityDiscussion, communityMessage, communityReaction } from "@/lib/db/schema"
import type { DiscussionCardData } from "@/components/forum/discussion-card"
import type { TopMember } from "@/components/forum/forum-sidebar"
import type { HotTopic } from "@/components/forum/right-rail"

const author = userTable

// Reusable subqueries via SQL for reply counts and last reply.
export async function getDiscussions({
  category,
  sort = "new",
}: {
  category?: string | null
  sort?: string
}): Promise<DiscussionCardData[]> {
  const replyCount = sql<number>`(
    SELECT count(*) FROM ${communityMessage} WHERE ${communityMessage.discussionId} = ${communityDiscussion.id}
  )`.as("reply_count")

  const rows = await db
    .select({
      id: communityDiscussion.id,
      title: communityDiscussion.title,
      content: communityDiscussion.content,
      category: communityDiscussion.category,
      pinned: communityDiscussion.pinned,
      solved: communityDiscussion.solved,
      views: communityDiscussion.views,
      createdAt: communityDiscussion.createdAt,
      authorId: communityDiscussion.userId,
      authorName: author.name,
      authorImage: author.image,
      authorRole: author.role,
      authorCreatedAt: author.createdAt,
      authorHasSub: author.hasSubscription,
      replies: replyCount,
    })
    .from(communityDiscussion)
    .leftJoin(author, eq(communityDiscussion.userId, author.id))
    .where(
      and(
        eq(communityDiscussion.kind, "discussion"),
        category ? eq(communityDiscussion.category, category) : undefined,
      ),
    )

  // Fetch last reply info for the listed discussions.
  const ids = rows.map((r) => r.id)
  const lastReplies = ids.length
    ? await db
        .select({
          discussionId: communityMessage.discussionId,
          name: author.name,
          image: author.image,
          role: author.role,
          createdAt: communityMessage.createdAt,
          rn: sql<number>`row_number() over (partition by ${communityMessage.discussionId} order by ${communityMessage.createdAt} desc)`.as(
            "rn",
          ),
        })
        .from(communityMessage)
        .leftJoin(author, eq(communityMessage.userId, author.id))
    : []

  const lastByDiscussion = new Map<string, (typeof lastReplies)[number]>()
  for (const lr of lastReplies) {
    if (Number(lr.rn) === 1) lastByDiscussion.set(lr.discussionId, lr)
  }

  let data: DiscussionCardData[] = rows.map((r) => {
    const lr = lastByDiscussion.get(r.id)
    return {
      id: r.id,
      title: r.title,
      content: r.content,
      category: r.category,
      pinned: r.pinned,
      solved: r.solved,
      views: r.views,
      createdAt: r.createdAt,
      authorName: r.authorName,
      authorImage: r.authorImage,
      authorRole: r.authorRole,
      authorCreatedAt: r.authorCreatedAt,
      authorHasSub: r.authorHasSub ?? false,
      replies: Number(r.replies),
      lastReplyName: lr?.name ?? null,
      lastReplyImage: lr?.image ?? null,
      lastReplyRole: lr?.role ?? null,
      lastReplyAt: lr?.createdAt ?? null,
    }
  })

  // Sorting.
  if (sort === "unanswered") data = data.filter((d) => d.replies === 0)
  if (sort === "solved") data = data.filter((d) => d.solved)

  data.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    if (sort === "popular") return b.replies - a.replies || b.views - a.views
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  return data
}

export async function getCategoryCounts(): Promise<Record<string, number>> {
  const rows = await db
    .select({
      category: communityDiscussion.category,
      count: sql<number>`count(*)`,
    })
    .from(communityDiscussion)
    .groupBy(communityDiscussion.category)
  const map: Record<string, number> = {}
  for (const r of rows) map[r.category] = Number(r.count)
  return map
}

export async function getTopMembers(): Promise<TopMember[]> {
  const rows = await db
    .select({
      id: userTable.id,
      name: userTable.name,
      image: userTable.image,
      role: userTable.role,
      reputation: userTable.reputation,
    })
    .from(userTable)
    .where(sql`${userTable.reputation} > 0`)
    .orderBy(desc(userTable.reputation))
    .limit(5)
  return rows
}

export async function getHotTopics(): Promise<HotTopic[]> {
  const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000)
  const replyCount = sql<number>`(
    SELECT count(*) FROM ${communityMessage} WHERE ${communityMessage.discussionId} = ${communityDiscussion.id}
  )`.as("reply_count")
  const rows = await db
    .select({
      id: communityDiscussion.id,
      title: communityDiscussion.title,
      createdAt: communityDiscussion.createdAt,
      replies: replyCount,
    })
    .from(communityDiscussion)
    .where(and(eq(communityDiscussion.kind, "discussion"), sql`${communityDiscussion.createdAt} > ${cutoff}`))
    .orderBy(desc(replyCount), desc(communityDiscussion.views))
    .limit(5)
  return rows.map((r) => ({ id: r.id, title: r.title, replies: Number(r.replies), createdAt: r.createdAt }))
}

export interface ArticleCardData {
  id: string
  title: string
  excerpt: string | null
  coverImage: string | null
  readingMinutes: number | null
  createdAt: Date | string
  authorName: string | null
  authorImage: string | null
  authorRole: string | null
}

export async function getArticles(): Promise<ArticleCardData[]> {
  const rows = await db
    .select({
      id: communityDiscussion.id,
      title: communityDiscussion.title,
      excerpt: communityDiscussion.excerpt,
      content: communityDiscussion.content,
      coverImage: communityDiscussion.coverImage,
      readingMinutes: communityDiscussion.readingMinutes,
      createdAt: communityDiscussion.createdAt,
      authorName: author.name,
      authorImage: author.image,
      authorRole: author.role,
    })
    .from(communityDiscussion)
    .leftJoin(author, eq(communityDiscussion.userId, author.id))
    .where(eq(communityDiscussion.kind, "article"))
    .orderBy(desc(communityDiscussion.createdAt))
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    excerpt: r.excerpt ?? r.content.slice(0, 180),
    coverImage: r.coverImage,
    readingMinutes: r.readingMinutes,
    createdAt: r.createdAt,
    authorName: r.authorName,
    authorImage: r.authorImage,
    authorRole: r.authorRole,
  }))
}

// Reaction aggregation for a set of targets.
export async function getReactions(
  targetType: "discussion" | "message",
  targetIds: string[],
  currentUserId: string,
) {
  if (targetIds.length === 0) return new Map<string, { emoji: string; count: number; reacted: boolean; users: string[] }[]>()
  const rows = await db
    .select({
      targetId: communityReaction.targetId,
      emoji: communityReaction.emoji,
      userId: communityReaction.userId,
      userName: author.name,
    })
    .from(communityReaction)
    .leftJoin(author, eq(communityReaction.userId, author.id))
    .where(eq(communityReaction.targetType, targetType))

  const map = new Map<string, Map<string, { emoji: string; count: number; reacted: boolean; users: string[] }>>()
  for (const r of rows) {
    if (!targetIds.includes(r.targetId)) continue
    if (!map.has(r.targetId)) map.set(r.targetId, new Map())
    const byEmoji = map.get(r.targetId)!
    if (!byEmoji.has(r.emoji)) byEmoji.set(r.emoji, { emoji: r.emoji, count: 0, reacted: false, users: [] })
    const entry = byEmoji.get(r.emoji)!
    entry.count += 1
    entry.users.push(r.userName ?? "Member")
    if (r.userId === currentUserId) entry.reacted = true
  }
  const out = new Map<string, { emoji: string; count: number; reacted: boolean; users: string[] }[]>()
  for (const [tid, byEmoji] of map) out.set(tid, Array.from(byEmoji.values()))
  return out
}

// Profile helpers.
export async function getUserProfile(userId: string) {
  const [u] = await db
    .select({
      id: userTable.id,
      name: userTable.name,
      username: userTable.username,
      image: userTable.image,
      bio: userTable.bio,
      role: userTable.role,
      reputation: userTable.reputation,
      hasSubscription: userTable.hasSubscription,
      createdAt: userTable.createdAt,
    })
    .from(userTable)
    .where(eq(userTable.id, userId))
    .limit(1)
  if (!u) return null

  const [{ posts }] = await db
    .select({ posts: sql<number>`count(*)` })
    .from(communityDiscussion)
    .where(eq(communityDiscussion.userId, userId))
  const [{ replies }] = await db
    .select({ replies: sql<number>`count(*)` })
    .from(communityMessage)
    .where(eq(communityMessage.userId, userId))

  const recent = await db
    .select({
      id: communityDiscussion.id,
      title: communityDiscussion.title,
      category: communityDiscussion.category,
      kind: communityDiscussion.kind,
      createdAt: communityDiscussion.createdAt,
    })
    .from(communityDiscussion)
    .where(eq(communityDiscussion.userId, userId))
    .orderBy(desc(communityDiscussion.createdAt))
    .limit(8)

  return { ...u, posts: Number(posts), replies: Number(replies), recent }
}
