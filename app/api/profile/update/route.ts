import { type NextRequest, NextResponse } from "next/server"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable, account as accountTable } from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"
import { mfRevokeSessions } from "@/lib/mediaforge"
import { usernameError, usernameTaken } from "@/lib/username"


export async function POST(req: NextRequest) {
  const reqHeaders = await headers()
  const session = await auth.api.getSession({ headers: reqHeaders })
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  if (!body) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  const name = typeof body.name === "string" ? body.name.trim() : undefined
  const username = typeof body.username === "string" ? body.username.trim().replace(/^@/, "") : undefined
  const bio = typeof body.bio === "string" ? body.bio.trim() : undefined
  const image = typeof body.image === "string" ? body.image.trim() : undefined
  const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : undefined
  const newPassword = typeof body.newPassword === "string" ? body.newPassword : undefined

  // Validation
  if (name !== undefined && (name.length < 2 || name.length > 60)) {
    return NextResponse.json({ error: "Name must be 2-60 characters." }, { status: 400 })
  }
  // Validate only a changed username, so an older one that predates the rules can be kept.
  const [current] = await db
    .select({ username: userTable.username })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)
  const usernameChanged = username !== undefined && username.length > 0 && username !== current?.username
  if (usernameChanged) {
    const invalid = usernameError(username)
    if (invalid) return NextResponse.json({ error: invalid }, { status: 400 })
  }
  if (bio !== undefined && bio.length > 280) {
    return NextResponse.json({ error: "Bio must be 280 characters or fewer." }, { status: 400 })
  }
  if (image !== undefined && image.length > 0 && !/^https:\/\/.+/.test(image)) {
    return NextResponse.json({ error: "Avatar must be an https:// URL." }, { status: 400 })
  }
  if (newPassword !== undefined && newPassword.length < 8) {
    return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 })
  }

  try {
    // Enforce unique username (case-insensitive, like the desktop server's lookup).
    if (usernameChanged && (await usernameTaken(username, session.user.id))) {
      return NextResponse.json({ error: "That username is already taken." }, { status: 409 })
    }

    // Handle password change/set.
    if (newPassword) {
      // Detect whether this user already has a credential account.
      const [credAccount] = await db
        .select({ id: accountTable.id })
        .from(accountTable)
        .where(and(eq(accountTable.userId, session.user.id), eq(accountTable.providerId, "credential")))
        .limit(1)

      if (credAccount) {
        // Existing credential — require current password.
        if (!currentPassword) {
          return NextResponse.json({ error: "Enter your current password." }, { status: 400 })
        }
        try {
          await auth.api.changePassword({
            body: { currentPassword, newPassword, revokeOtherSessions: false },
            headers: reqHeaders,
          })
        } catch {
          return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 })
        }
      } else {
        // OAuth-only user — set a password for the first time using Better Auth's
        // built-in setPassword API (available since v1.2, confirmed in v1.6 exports).
        try {
          await auth.api.setPassword({
            body: { newPassword },
            headers: reqHeaders,
          })
        } catch (err: any) {
          const msg = (err as any)?.message ?? ""
          if (/TOO_SHORT|short/i.test(msg)) {
            return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 })
          }
          return NextResponse.json({ error: "Could not set password." }, { status: 400 })
        }
      }
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() }
    if (name !== undefined) updates.name = name
    if (username !== undefined) updates.username = username || null
    if (bio !== undefined) updates.bio = bio || null
    if (image !== undefined) updates.image = image || null

    if (Object.keys(updates).length > 1) {
      await db.update(userTable).set(updates).where(eq(userTable.id, session.user.id))
    }

    // The desktop server reads the same account table, so the new password already
    // works there; just sign the user out of desktop apps that used the old one.
    if (newPassword) await mfRevokeSessions(session.user.id)

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.log("[v0] Profile update error:", err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: "Could not update profile." }, { status: 500 })
  }
}
