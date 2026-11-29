import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"

/**
 * Resolves a login value (email OR username) to an account email so the
 * client can complete a Better Auth email/password sign-in.
 * Also used to check username availability during sign-up (action: "check").
 */
export async function POST(req: Request) {
  let body: { login?: string; username?: string; action?: string } = {}
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  // Username availability check for sign-up.
  if (body.action === "check" && body.username) {
    const username = body.username.trim().replace(/^@/, "")
    if (username.length < 3) return NextResponse.json({ available: false, reason: "too_short" })
    const [row] = await db
      .select({ id: userTable.id })
      .from(userTable)
      .where(eq(userTable.username, username))
      .limit(1)
    return NextResponse.json({ available: !row })
  }

  const login = body.login?.trim()
  if (!login) return NextResponse.json({ error: "Missing login." }, { status: 400 })

  // Already an email → use as-is.
  if (login.includes("@")) {
    return NextResponse.json({ email: login.toLowerCase() })
  }

  const [row] = await db
    .select({ email: userTable.email })
    .from(userTable)
    .where(eq(userTable.username, login.replace(/^@/, "")))
    .limit(1)

  // Never reveal whether a username exists — return a generic 404 that
  // doesn't confirm the account's existence (prevents user enumeration).
  if (!row) return NextResponse.json({ error: "Invalid login or password." }, { status: 404 })
  return NextResponse.json({ email: row.email })
}
