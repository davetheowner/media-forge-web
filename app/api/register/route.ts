import { NextResponse } from "next/server"
import { mfRegisterUser } from "@/lib/mediaforge"

/**
 * POST /api/register
 * Registers the user on the Media Forge desktop server.
 * Called from the sign-up form AFTER Better Auth creates the account,
 * forwarding the plaintext password so the desktop app can authenticate.
 *
 * This is a fire-and-forget bridge — failure here must NOT block the web
 * sign-up. The user is already created in the web DB at this point.
 */
export async function POST(req: Request) {
  let body: { username?: string; email?: string; password?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 })
  }

  const { username, email, password } = body

  if (!username || !email || !password) {
    return NextResponse.json({ ok: false, error: "username, email and password are required" }, { status: 400 })
  }

  if (username.length < 3 || username.length > 30 || /\s/.test(username)) {
    return NextResponse.json({ ok: false, error: "Invalid username" }, { status: 400 })
  }

  if (password.length < 6) {
    return NextResponse.json({ ok: false, error: "Password must be at least 6 characters" }, { status: 400 })
  }

  const result = await mfRegisterUser({ username, email, password })
  return NextResponse.json(result)
}
