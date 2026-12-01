import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { usernameError, usernameTaken } from "@/lib/username"
import { clientIp, consumeRateLimit } from "@/lib/rate-limit-db"

/**
 * POST /api/auth-lookup  { action: "check", username }
 * Username availability check for the sign-up form. It no longer resolves a
 * username to an email: username sign-in goes through /api/login.
 */
export async function POST(req: Request) {
  const limit = await consumeRateLimit(`lookup:${clientIp(await headers())}`, 60, 30)
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 })
  }

  const body = (await req.json().catch(() => null)) as { username?: unknown; action?: unknown } | null
  if (body?.action !== "check" || typeof body.username !== "string") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  const username = body.username.trim().replace(/^@/, "")
  const error = usernameError(username)
  if (error) return NextResponse.json({ available: false, reason: error })
  return NextResponse.json({ available: !(await usernameTaken(username)) })
}
