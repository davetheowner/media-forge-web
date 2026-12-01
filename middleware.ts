import { NextRequest, NextResponse } from "next/server"
import { rateLimit } from "@/lib/rate-limit"

/**
 * First, per-instance layer only. The real limits are shared in Postgres
 * (lib/rate-limit-db.ts, Better Auth rateLimit in lib/auth.ts).
 * Auth endpoints that are expensive / sensitive to brute-force.
 * Better Auth mounts everything under /api/auth/[action].
 */
const RATE_LIMITED_PATHS: Record<string, { limit: number; windowMs: number }> = {
  "/api/auth/sign-in/email": { limit: 10, windowMs: 60_000 },            // 10 attempts / min
  // Better Auth v1.6 uses /request-password-reset (not /forget-password)
  "/api/auth/request-password-reset": { limit: 5, windowMs: 60_000 },  // 5 attempts / min
  "/api/auth/reset-password": { limit: 5, windowMs: 60_000 },           // 5 attempts / min
  "/api/auth/send-verification-email": { limit: 3, windowMs: 60_000 },  // 3 / min
  "/api/login": { limit: 10, windowMs: 60_000 },                         // username sign-in
  "/api/auth-lookup": { limit: 20, windowMs: 60_000 },                  // prevents username enumeration
}

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  )
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const config = RATE_LIMITED_PATHS[pathname]

  if (config && req.method === "POST") {
    const ip = getIp(req)
    const key = `${ip}:${pathname}`
    const result = rateLimit(key, config.limit, config.windowMs)

    if (!result.ok) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down and try again." },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil(result.retryAfterMs / 1000)),
            "X-RateLimit-Limit": String(config.limit),
          },
        },
      )
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/api/auth/sign-in/email",
    "/api/auth/request-password-reset",
    "/api/auth/reset-password",
    "/api/auth/send-verification-email",
    "/api/login",
    "/api/auth-lookup",
  ],
}
