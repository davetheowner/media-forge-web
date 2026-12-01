"use server"

import { revalidatePath } from "next/cache"
import { and, eq, ne } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { account as accountTable, user as userTable } from "@/lib/db/schema"
import { getAdminUser, isOwner, OWNER_EMAIL } from "@/lib/admin"
import { mfActivateSubscription, mfDeactivateSubscription, mfDeleteUser, mfRevokeSessions, type MfPlan } from "@/lib/mediaforge"
import { usernameError, usernameTaken } from "@/lib/username"
import { syncToDesktop } from "@/lib/sync"

export interface UpdateUserInput {
  id: string
  name?: string
  email?: string
  username?: string
  role?: string
  newPassword?: string
  /** "free" | "lite" | "pro" | "max" | "unlimited" */
  subscriptionPlan?: string
}

const ASSIGNABLE_ROLES = ["user", "mentor", "moderator", "admin"]

export interface ActionResult {
  ok: boolean
  error?: string
}

export async function updateUser(input: UpdateUserInput): Promise<ActionResult> {
  const admin = await getAdminUser()
  if (!admin) return { ok: false, error: "Not authorized." }

  const [target] = await db.select().from(userTable).where(eq(userTable.id, input.id)).limit(1)
  if (!target) return { ok: false, error: "User not found." }

  const name = input.name?.trim()
  const email = input.email?.trim().toLowerCase()
  const username = input.username?.trim().replace(/^@/, "") || null

  if (email !== undefined && email.length > 0 && email !== target.email) {
    // Guard email uniqueness.
    const [clash] = await db
      .select({ id: userTable.id })
      .from(userTable)
      .where(and(eq(userTable.email, email), ne(userTable.id, input.id)))
      .limit(1)
    if (clash) return { ok: false, error: "That email is already in use." }
  }

  if (username && username !== target.username) {
    // Same rules as sign-up, except reserved names, which staff may hand out.
    const invalid = usernameError(username)
    if (invalid && invalid !== "That username is reserved.") return { ok: false, error: invalid }
    if (await usernameTaken(username, input.id)) return { ok: false, error: "That username is already taken." }
  }

  // Resolve the role: never downgrade an owner, and only accept known roles.
  let role = target.role
  if (
    input.role !== undefined &&
    ASSIGNABLE_ROLES.includes(input.role) &&
    target.role !== "owner" &&
    target.email !== OWNER_EMAIL
  ) {
    role = input.role
  }

  // Determine new plan and active flag from the explicit plan choice.
  const PAID_PLANS = ["lite", "pro", "max", "unlimited"]
  const newPlan = input.subscriptionPlan ?? target.subscriptionPlan
  const newHasSub = PAID_PLANS.includes(newPlan)
  const planChanged = newPlan !== target.subscriptionPlan

  try {
    await db
      .update(userTable)
      .set({
        name: name && name.length > 0 ? name : target.name,
        email: email && email.length > 0 ? email : target.email,
        username,
        role,
        hasSubscription: newHasSub,
        subscriptionPlan: newPlan,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, input.id))

    // Update the credential password if a new one was supplied.
    if (input.newPassword && input.newPassword.length >= 8) {
      const ctx = await auth.$context
      const hash = await ctx.password.hash(input.newPassword)
      await db
        .update(accountTable)
        .set({ password: hash, updatedAt: new Date() })
        .where(and(eq(accountTable.userId, input.id), eq(accountTable.providerId, "credential")))
      // Same table on the desktop server: sign the user out of desktop apps there.
      await mfRevokeSessions(input.id)
    }

    // Sync subscription state to the MF desktop server whenever the plan changed.
    if (planChanged) {
      const mfLogin = target.username ?? target.email
      if (newHasSub) {
        await mfActivateSubscription({ username: mfLogin, plan: newPlan as MfPlan, months: 1 })
      } else {
        await mfDeactivateSubscription(mfLogin)
      }
    }

    // Also keep legacy desktop sync up-to-date.
    await syncToDesktop({
      old_email: target.email,
      email: email && email.length > 0 ? email : target.email,
      name: name && name.length > 0 ? name : target.name,
      username: username ?? undefined,
      login: username ?? undefined,
      has_subscription: newHasSub,
      subscription_plan: newPlan,
    })

    revalidatePath("/admin")
    return { ok: true }
  } catch (err) {
    console.log("[v0] updateUser failed:", err instanceof Error ? err.message : String(err))
    return { ok: false, error: "Could not save changes." }
  }
}

export async function deleteUser(id: string): Promise<ActionResult> {
  const admin = await getAdminUser()
  if (!admin) return { ok: false, error: "Not authorized." }

  const [target] = await db.select().from(userTable).where(eq(userTable.id, id)).limit(1)
  if (!target) return { ok: false, error: "User not found." }

  // Protect the owner account from deletion.
  if (isOwner(target) || target.email === OWNER_EMAIL) {
    return { ok: false, error: "The owner account cannot be deleted." }
  }

  try {
    await db.delete(userTable).where(eq(userTable.id, id))

    // Sync deletion to the MF desktop server — purges their sessions, HWID
    // bindings, and SQLite user row. Best-effort: web deletion is not blocked
    // by MF server availability.
    const mfLogin = target.username ?? target.email
    await mfDeleteUser(mfLogin).catch((err) => {
      console.log("[v0] MF deleteUser sync failed (non-fatal):", err?.message ?? err)
    })

    await syncToDesktop({ old_email: target.email, email: target.email, has_subscription: false, subscription_plan: null })
    revalidatePath("/admin")
    return { ok: true }
  } catch (err) {
    console.log("[v0] deleteUser failed:", err instanceof Error ? err.message : String(err))
    return { ok: false, error: "Could not delete user." }
  }
}
