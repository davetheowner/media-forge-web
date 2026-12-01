import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { sql } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { clientIp, consumeRateLimit } from "@/lib/rate-limit-db"

/**
 * POST /api/login  { login, password }
 * Sign-in with a username. The username is resolved to the account email here,
 * on the server, so the email is never sent to the browser (the old
 * /api/auth-lookup handed out any user's email for their public username).
 * Email logins go straight to Better Auth's /api/auth/sign-in/email.
 */
export async function POST(req: Request) {
  const reqHeaders = await headers()
  const limit = await consumeRateLimit(`login:${clientIp(reqHeaders)}`, 60, 10)
  if (!limit.allowed) {
    return NextResponse.json(
      { message: "Too many attempts. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter ?? 60) } },
    )
  }

  const body = (await req.json().catch(() => null)) as { login?: unknown; password?: unknown } | null
  const login = typeof body?.login === "string" ? body.login.trim().replace(/^@/, "") : ""
  const password = typeof body?.password === "string" ? body.password : ""
  if (!login || !password) {
    return NextResponse.json({ message: "Invalid login or password." }, { status: 400 })
  }

  const [row] = await db
    .select({ email: userTable.email })
    .from(userTable)
    .where(sql`lower(${userTable.username}) = lower(${login})`)
    .orderBy(sql`(${userTable.username} = ${login}) desc`, userTable.createdAt)
    .limit(1)
  if (!row) {
    return NextResponse.json({ message: "Invalid login or password." }, { status: 401 })
  }

  // Returns Better Auth's own response, including its session cookie and its
  // 401 / 403 (email not verified) errors.
  return auth.api.signInEmail({
    body: { email: row.email, password },
    headers: reqHeaders,
    asResponse: true,
  })
}
