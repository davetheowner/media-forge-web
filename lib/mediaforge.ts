import "server-only"

const MF_SERVER = process.env.MEDIA_FORGE_SERVER_URL ?? "https://api.mymediaforge.com"
const MF_API_KEY = process.env.MEDIA_FORGE_API_KEY ?? ""

export const mfEnabled = Boolean(MF_API_KEY)

/** Headers for admin endpoints (require X-API-Key). */
function adminHeaders(): HeadersInit {
  return {
    "Content-Type": "application/json",
    "X-API-Key": MF_API_KEY,
  }
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type MfPlan = "free" | "lite" | "pro" | "max" | "unlimited"

export interface MfRegisterResult {
  ok: boolean
  user_id?: number
  error?: string
}

export interface MfActivateResult {
  ok: boolean
  message?: string
  expires?: string
  error?: string
}

export interface MfDeactivateResult {
  ok: boolean
  message?: string
  error?: string
}

export interface MfUser {
  id: number
  username: string
  email: string
  plan: MfPlan
  subscription_active: number
  subscription_expires: string | null
  created_at: string
}

export interface MfCheckResult {
  ok: boolean
  plan?: MfPlan
  subscription_active?: boolean
  subscription_expires?: string | null
  error?: string
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Registers a user on the Media Forge desktop server.
 * Called right after Better Auth creates a new account.
 * Fails softly — a server outage must never break web sign-up.
 */
export async function mfRegisterUser(payload: {
  username: string
  email: string
  password: string
}): Promise<MfRegisterResult> {
  if (!mfEnabled) {
    console.log("[v0] MF server not configured — skipping registration sync")
    return { ok: false, error: "MF server not configured" }
  }
  try {
    const res = await fetch(`${MF_SERVER}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    })
    const data = (await res.json()) as MfRegisterResult
    if (!data.ok) {
      console.log("[v0] MF register failed:", data.error)
    }
    return data
  } catch (err) {
    console.log("[v0] MF register error:", err instanceof Error ? err.message : String(err))
    return { ok: false, error: "Server unavailable" }
  }
}

/**
 * Activates a subscription on the Media Forge server.
 * Called from the Stripe webhook when a checkout completes.
 */
export async function mfActivateSubscription(params: {
  username: string
  plan: MfPlan
  months?: number
}): Promise<MfActivateResult> {
  if (!mfEnabled) {
    console.log("[v0] MF server not configured — skipping activation sync")
    return { ok: false, error: "MF server not configured" }
  }
  const { username, plan, months = 1 } = params
  const url = `${MF_SERVER}/admin/activate?username=${encodeURIComponent(username)}&plan=${plan}&months=${months}`
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: adminHeaders(),
      signal: AbortSignal.timeout(8000),
    })
    const data = (await res.json()) as MfActivateResult
    if (!data.ok) {
      console.log("[v0] MF activate failed:", data.error)
    }
    return data
  } catch (err) {
    console.log("[v0] MF activate error:", err instanceof Error ? err.message : String(err))
    return { ok: false, error: "Server unavailable" }
  }
}

/**
 * Deactivates a subscription on the Media Forge server.
 * Called from the Stripe webhook when a subscription is cancelled.
 */
export async function mfDeactivateSubscription(username: string): Promise<MfDeactivateResult> {
  if (!mfEnabled) {
    console.log("[v0] MF server not configured — skipping deactivation sync")
    return { ok: false, error: "MF server not configured" }
  }
  const url = `${MF_SERVER}/admin/deactivate?username=${encodeURIComponent(username)}`
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: adminHeaders(),
      signal: AbortSignal.timeout(8000),
    })
    const data = (await res.json()) as MfDeactivateResult
    if (!data.ok) {
      console.log("[v0] MF deactivate failed:", data.error)
    }
    return data
  } catch (err) {
    console.log("[v0] MF deactivate error:", err instanceof Error ? err.message : String(err))
    return { ok: false, error: "Server unavailable" }
  }
}

/**
 * Deletes a user from the Media Forge desktop server.
 * Called from the CRM deleteUser action and self-serve account deletion.
 * Removes their sessions, HWID bindings, and the account row from SQLite.
 */
export async function mfDeleteUser(username: string): Promise<{ ok: boolean; error?: string }> {
  if (!mfEnabled) {
    console.log("[v0] MF server not configured — skipping delete sync")
    return { ok: false, error: "MF server not configured" }
  }
  try {
    const res = await fetch(`${MF_SERVER}/admin/delete-user`, {
      method: "POST",
      headers: adminHeaders(),
      body: JSON.stringify({ username }),
      signal: AbortSignal.timeout(8000),
    })
    const data = (await res.json()) as { ok: boolean; message?: string; error?: string }
    if (!data.ok) {
      console.log("[v0] MF delete-user failed:", data.error)
    }
    return data
  } catch (err) {
    console.log("[v0] MF delete-user error:", err instanceof Error ? err.message : String(err))
    return { ok: false, error: "Server unavailable" }
  }
}

/**
 * Looks up a single user's subscription status on the MF server.
 * Identifies by email or username (the server's get_user_by_login accepts both).
 */
export async function mfCheckSubscription(login: string): Promise<MfCheckResult> {
  if (!mfEnabled) {
    return { ok: false, error: "MF server not configured" }
  }
  try {
    const res = await fetch(`${MF_SERVER}/admin/users`, {
      headers: adminHeaders(),
      signal: AbortSignal.timeout(8000),
    })
    const data = (await res.json()) as { ok: boolean; users?: MfUser[]; error?: string }
    if (!data.ok || !data.users) {
      return { ok: false, error: data.error ?? "Server error" }
    }
    const user = data.users.find((u) => u.email === login || u.username === login)
    if (!user) {
      return { ok: false, error: "User not found" }
    }
    return {
      ok: true,
      plan: user.plan,
      subscription_active: !!user.subscription_active,
      subscription_expires: user.subscription_expires,
    }
  } catch (err) {
    console.log("[v0] MF check error:", err instanceof Error ? err.message : String(err))
    return { ok: false, error: "Server unavailable" }
  }
}
