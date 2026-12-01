"use server"

import { randomUUID } from "crypto"
import { headers } from "next/headers"
import { revalidatePath } from "next/cache"
import { and, eq, sql } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable, communityDiscussion, communityMessage, communityReaction } from "@/lib/db/schema"
import { isOwner } from "@/lib/admin"
import { canManage, canModerate, canPostInCategory, categoryBySlug, REACTION_EMOJIS } from "@/lib/forum"

interface Gate {
  userId: string
  role: string
  hasSubscription: boolean
}

async function requireSubscriber(): Promise<{ error: string } | Gate> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return { error: "You must be signed in." }

  const [dbUser] = await db
    .select({ id: userTable.id, role: userTable.role, hasSubscription: userTable.hasSubscription })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)

  if (!dbUser) return { error: "Account not found." }
  if (!dbUser.hasSubscription && !canModerate(dbUser.role)) {
    return { error: "An active subscription is required." }
  }
  return { userId: dbUser.id, role: dbUser.role, hasSubscription: dbUser.hasSubscription }
}

function estimateReadingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).length
  return Math.max(1, Math.round(words / 200))
}

export async function createDiscussion(formData: FormData) {
  const gate = await requireSubscriber()
  if ("error" in gate) return { error: gate.error }

  const title = String(formData.get("title") ?? "").trim()
  const content = String(formData.get("content") ?? "").trim()
  const category = String(formData.get("category") ?? "general").trim()
  const kind = categoryBySlug(category)?.articles ? "article" : "discussion"
  const coverImage = String(formData.get("coverImage") ?? "").trim() || null

  if (title.length < 3 || title.length > 140) return { error: "Title must be 3-140 characters." }
  if (content.length < 1 || content.length > 20000) return { error: "Content must be 1-20000 characters." }
  if (!categoryBySlug(category)) return { error: "Unknown category." }
  if (!canPostInCategory(gate.role, category)) return { error: "Only staff can post in this category." }
  // Only mentors/staff can publish articles.
  if (kind === "article" && !canModerate(gate.role)) return { error: "Only mentors can publish articles." }

  const id = randomUUID()
  await db.insert(communityDiscussion).values({
    id,
    title,
    content,
    category,
    kind,
    coverImage: kind === "article" ? coverImage : null,
    excerpt: kind === "article" ? content.slice(0, 180) : null,
    readingMinutes: kind === "article" ? estimateReadingMinutes(content) : null,
    userId: gate.userId,
  })

  revalidatePath("/community")
  return { ok: true, id, kind }
}

export async function createMessage(formData: FormData) {
  const gate = await requireSubscriber()
  if ("error" in gate) return { error: gate.error }

  const discussionId = String(formData.get("discussionId") ?? "").trim()
  const parentId = String(formData.get("parentId") ?? "").trim() || null
  const content = String(formData.get("content") ?? "").trim()
  if (!discussionId) return { error: "Missing discussion." }
  if (content.length < 1 || content.length > 5000) return { error: "Reply must be 1-5000 characters." }

  const [discussion] = await db
    .select({ id: communityDiscussion.id })
    .from(communityDiscussion)
    .where(eq(communityDiscussion.id, discussionId))
    .limit(1)
  if (!discussion) return { error: "Discussion not found." }

  // Only allow one level of nesting: if the parent itself has a parent, attach to the root.
  let resolvedParent = parentId
  if (parentId) {
    const [parent] = await db
      .select({ parentId: communityMessage.parentId })
      .from(communityMessage)
      .where(eq(communityMessage.id, parentId))
      .limit(1)
    if (parent?.parentId) resolvedParent = parent.parentId
  }

  await db.insert(communityMessage).values({
    id: randomUUID(),
    discussionId,
    userId: gate.userId,
    parentId: resolvedParent,
    content,
  })

  revalidatePath(`/community/${discussionId}`)
  return { ok: true }
}

export async function incrementViews(discussionId: string) {
  await db
    .update(communityDiscussion)
    .set({ views: sql`${communityDiscussion.views} + 1` })
    .where(eq(communityDiscussion.id, discussionId))
  return { ok: true }
}

export async function toggleSolved(discussionId: string) {
  const gate = await requireSubscriber()
  if ("error" in gate) return { error: gate.error }

  const [d] = await db
    .select({ id: communityDiscussion.id, userId: communityDiscussion.userId, solved: communityDiscussion.solved })
    .from(communityDiscussion)
    .where(eq(communityDiscussion.id, discussionId))
    .limit(1)
  if (!d) return { error: "Discussion not found." }
  // Thread author or a moderator may toggle solved.
  if (d.userId !== gate.userId && !canModerate(gate.role)) return { error: "Not authorized." }

  const next = !d.solved
  await db.update(communityDiscussion).set({ solved: next }).where(eq(communityDiscussion.id, discussionId))
  revalidatePath(`/community/${discussionId}`)
  return { ok: true, solved: next }
}

export async function togglePinned(discussionId: string) {
  const gate = await requireSubscriber()
  if ("error" in gate) return { error: gate.error }
  if (!canManage(gate.role)) return { error: "Not authorized." }

  const [d] = await db
    .select({ pinned: communityDiscussion.pinned })
    .from(communityDiscussion)
    .where(eq(communityDiscussion.id, discussionId))
    .limit(1)
  if (!d) return { error: "Discussion not found." }

  const next = !d.pinned
  await db.update(communityDiscussion).set({ pinned: next }).where(eq(communityDiscussion.id, discussionId))
  revalidatePath("/community")
  revalidatePath(`/community/${discussionId}`)
  return { ok: true, pinned: next }
}

export async function deleteDiscussion(discussionId: string) {
  const gate = await requireSubscriber()
  if ("error" in gate) return { error: gate.error }

  const [d] = await db
    .select({ userId: communityDiscussion.userId })
    .from(communityDiscussion)
    .where(eq(communityDiscussion.id, discussionId))
    .limit(1)
  if (!d) return { error: "Discussion not found." }
  if (d.userId !== gate.userId && !canManage(gate.role)) return { error: "Not authorized." }

  await db.delete(communityDiscussion).where(eq(communityDiscussion.id, discussionId))
  revalidatePath("/community")
  return { ok: true }
}

export async function deleteMessage(messageId: string) {
  const gate = await requireSubscriber()
  if ("error" in gate) return { error: gate.error }

  const [m] = await db
    .select({ userId: communityMessage.userId, discussionId: communityMessage.discussionId })
    .from(communityMessage)
    .where(eq(communityMessage.id, messageId))
    .limit(1)
  if (!m) return { error: "Reply not found." }
  if (m.userId !== gate.userId && !canManage(gate.role)) return { error: "Not authorized." }

  await db.delete(communityMessage).where(eq(communityMessage.id, messageId))
  revalidatePath(`/community/${m.discussionId}`)
  return { ok: true }
}

export async function editDiscussion(formData: FormData) {
  const gate = await requireSubscriber()
  if ("error" in gate) return { error: gate.error }

  const id = String(formData.get("id") ?? "").trim()
  const title = String(formData.get("title") ?? "").trim()
  const content = String(formData.get("content") ?? "").trim()
  if (title.length < 3 || title.length > 140) return { error: "Title must be 3-140 characters." }
  if (content.length < 1) return { error: "Content is required." }

  const [d] = await db
    .select({ userId: communityDiscussion.userId, kind: communityDiscussion.kind })
    .from(communityDiscussion)
    .where(eq(communityDiscussion.id, id))
    .limit(1)
  if (!d) return { error: "Not found." }
  if (d.userId !== gate.userId && !canModerate(gate.role)) return { error: "Not authorized." }

  await db
    .update(communityDiscussion)
    .set({
      title,
      content,
      excerpt: d.kind === "article" ? content.slice(0, 180) : null,
      readingMinutes: d.kind === "article" ? estimateReadingMinutes(content) : null,
      updatedAt: new Date(),
    })
    .where(eq(communityDiscussion.id, id))
  revalidatePath(`/community/${id}`)
  return { ok: true }
}

export async function toggleReaction(targetType: "discussion" | "message", targetId: string, emoji: string) {
  if (!(REACTION_EMOJIS as readonly string[]).includes(emoji)) return { error: "Unknown reaction." }
  if (targetType !== "discussion" && targetType !== "message") return { error: "Invalid target." }
  const gate = await requireSubscriber()
  if ("error" in gate) return { error: gate.error }

  const [existing] = await db
    .select({ id: communityReaction.id })
    .from(communityReaction)
    .where(
      and(
        eq(communityReaction.targetType, targetType),
        eq(communityReaction.targetId, targetId),
        eq(communityReaction.userId, gate.userId),
        eq(communityReaction.emoji, emoji),
      ),
    )
    .limit(1)

  if (existing) {
    await db.delete(communityReaction).where(eq(communityReaction.id, existing.id))
    // Take the point back, otherwise un-react / re-react farms reputation.
    await grantAuthorReputation(targetType, targetId, gate.userId, -1)
  } else {
    await db.insert(communityReaction).values({
      id: randomUUID(),
      targetType,
      targetId,
      userId: gate.userId,
      emoji,
    })
    // Grant reputation to the content author when someone reacts (not self-reactions).
    await grantAuthorReputation(targetType, targetId, gate.userId, 1)
  }

  revalidatePath("/community", "layout")
  return { ok: true }
}

async function grantAuthorReputation(
  targetType: "discussion" | "message",
  targetId: string,
  actorId: string,
  amount: number,
) {
  const table = targetType === "discussion" ? communityDiscussion : communityMessage
  const [row] = await db.select({ userId: table.userId }).from(table).where(eq(table.id, targetId)).limit(1)
  if (!row || row.userId === actorId) return
  await db
    .update(userTable)
    .set({ reputation: sql`${userTable.reputation} + ${amount}` })
    .where(eq(userTable.id, row.userId))
}

export async function searchDiscussions(query: string) {
  const q = query.trim()
  if (q.length < 2) return { results: [] as { id: string; title: string; category: string; kind: string }[] }
  const rows = await db
    .select({
      id: communityDiscussion.id,
      title: communityDiscussion.title,
      category: communityDiscussion.category,
      kind: communityDiscussion.kind,
    })
    .from(communityDiscussion)
    .where(sql`${communityDiscussion.title} ILIKE ${"%" + q + "%"} OR ${communityDiscussion.content} ILIKE ${"%" + q + "%"}`)
    .orderBy(sql`${communityDiscussion.pinned} DESC, ${communityDiscussion.createdAt} DESC`)
    .limit(12)
  return { results: rows }
}

export async function setUserRole(targetId: string, role: string) {
  // Only the owner and admins change roles. Moderators used to be allowed too,
  // which let a moderator make themselves (or anyone) an admin with CRM access.
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return { error: "Not authorized." }
  const [me] = await db
    .select({ id: userTable.id, role: userTable.role, email: userTable.email })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)
  if (!me) return { error: "Not authorized." }
  const meIsOwner = isOwner(me)
  if (!meIsOwner && me.role !== "admin") return { error: "Not authorized." }

  const allowed = ["user", "mentor", "moderator", "admin"]
  if (!allowed.includes(role)) return { error: "Invalid role." }

  const [target] = await db
    .select({ id: userTable.id, role: userTable.role, email: userTable.email })
    .from(userTable)
    .where(eq(userTable.id, targetId))
    .limit(1)
  if (!target) return { error: "User not found." }
  if (isOwner(target)) return { error: "The owner's role cannot be changed." }
  // Only the owner appoints or removes admins.
  if (!meIsOwner && (role === "admin" || target.role === "admin")) return { error: "Only the owner can change admins." }

  await db.update(userTable).set({ role }).where(eq(userTable.id, targetId))
  revalidatePath("/admin")
  return { ok: true }
}
