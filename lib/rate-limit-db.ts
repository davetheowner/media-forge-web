import "server-only"
import { pool } from "@/lib/db"

/**
 * Rate limiting shared by every serverless instance (table `rate_limit` in Neon).
 * The in-memory limiter in middleware only counts per instance, so on Vercel it
 * is a first layer at best; this one is the real limit for sign-in and lookups.
 *
 * One atomic upsert per request: a fixed window that restarts once it has elapsed.
 */
export async function consumeRateLimit(
  key: string,
  windowSeconds: number,
  max: number,
): Promise<{ allowed: boolean; retryAfter: number | null }> {
  const now = Date.now()
  const windowMs = windowSeconds * 1000
  const { rows } = await pool.query<{ count: number; window_start: string }>(
    `INSERT INTO rate_limit (key, count, window_start) VALUES ($1, 1, $2)
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN rate_limit.window_start <= $2 - $3 THEN 1 ELSE rate_limit.count + 1 END,
       window_start = CASE WHEN rate_limit.window_start <= $2 - $3 THEN $2 ELSE rate_limit.window_start END
     RETURNING count, window_start`,
    [key, now, windowMs],
  )

  // Occasionally drop rows whose window ended long ago so the table stays small.
  if (Math.random() < 0.01) {
    pool.query("DELETE FROM rate_limit WHERE window_start < $1", [now - 86_400_000]).catch(() => {})
  }

  const { count, window_start } = rows[0]
  if (count <= max) return { allowed: true, retryAfter: null }
  return { allowed: false, retryAfter: Math.max(1, Math.ceil((Number(window_start) + windowMs - now) / 1000)) }
}

/** Better Auth rate-limit storage backed by the same table. */
export const betterAuthRateLimitStorage = {
  consume: (key: string, rule: { window: number; max: number }) => consumeRateLimit(`ba:${key}`, rule.window, rule.max),
  // Only used by Better Auth's legacy non-atomic path (consume is preferred).
  async get(key: string) {
    const { rows } = await pool.query<{ count: number; window_start: string }>(
      "SELECT count, window_start FROM rate_limit WHERE key = $1",
      [`ba:${key}`],
    )
    if (!rows[0]) return null
    return { key, count: rows[0].count, lastRequest: Number(rows[0].window_start) }
  },
  async set(key: string, value: { count: number; lastRequest: number }) {
    await pool.query(
      `INSERT INTO rate_limit (key, count, window_start) VALUES ($1, $2, $3)
       ON CONFLICT (key) DO UPDATE SET count = $2, window_start = $3`,
      [`ba:${key}`, value.count, value.lastRequest],
    )
  },
}

/** Client IP as Vercel reports it (Vercel overwrites x-forwarded-for, so it can't be spoofed there). */
export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0].trim() || headers.get("x-real-ip") || "unknown"
}
