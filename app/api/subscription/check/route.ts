import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { mfCheckSubscription } from "@/lib/mediaforge"

/**
 * POST /api/subscription/check
 * Returns the subscription status for the currently signed-in user
 * by querying the Media Forge server directly (source of truth).
 */
export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 })
  }

  // Allow an explicit login override (email or username), otherwise use session user.
  let login: string
  try {
    const body = await req.json()
    login = body.login || session.user.email
  } catch {
    login = session.user.email
  }

  const result = await mfCheckSubscription(login)
  return NextResponse.json(result)
}
