/**
 * Simple in-memory rate limiter using a sliding-window counter.
 * Works in both Node.js and Edge runtimes.
 *
 * Limitations: state is per-process; use Upstash Redis if you need
 * distributed rate-limiting across multiple serverless instances.
 */

interface Entry {
  count: number
  windowStart: number
}

const store = new Map<string, Entry>()

/**
 * Check whether a key has exceeded the allowed rate.
 *
 * @param key      Unique identifier (e.g. IP + route slug)
 * @param limit    Max requests per window
 * @param windowMs Window duration in milliseconds
 * @returns `{ ok: true }` when allowed, `{ ok: false, retryAfterMs }` when blocked
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { ok: true } | { ok: false; retryAfterMs: number } {
  const now = Date.now()

  // Purge stale entries every ~500 calls to avoid unbounded growth
  if (store.size > 0 && Math.random() < 0.002) {
    for (const [k, e] of store) {
      if (now - e.windowStart > windowMs) store.delete(k)
    }
  }

  const entry = store.get(key)

  if (!entry || now - entry.windowStart > windowMs) {
    // First request in a fresh window
    store.set(key, { count: 1, windowStart: now })
    return { ok: true }
  }

  entry.count += 1

  if (entry.count > limit) {
    const retryAfterMs = windowMs - (now - entry.windowStart)
    return { ok: false, retryAfterMs }
  }

  return { ok: true }
}
