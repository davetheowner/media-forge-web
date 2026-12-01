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

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Signs a user out of every desktop app (e.g. after a password change on the site).
 * Identified by account id: the site and the server share the user table.
 */
export async function mfRevokeSessions(userId: string): Promise<{ ok: boolean; error?: string }> {
  if (!mfEnabled) return { ok: false, error: "MF server not configured" }
  try {
    const res = await fetch(`${MF_SERVER}/admin/revoke-sessions`, {
      method: "POST",
      headers: adminHeaders(),
      body: JSON.stringify({ user_id: userId }),
      signal: AbortSignal.timeout(8000),
    })
    const data = (await res.json()) as { ok: boolean; error?: string }
    if (!data.ok) console.log("[mf] revoke-sessions failed:", data.error)
    return data
  } catch (err) {
    console.log("[mf] revoke-sessions error:", err instanceof Error ? err.message : String(err))
    return { ok: false, error: "Server unavailable" }
  }
}

/**
 * Issues a desktop app session for an account signed in on the site
 * (Google sign-in from the desktop app goes through the site).
 * The account moves to `hwid`; its previous device is signed out.
 */
export async function mfIssueDesktopSession(
  userId: string,
  hwid: string,
): Promise<{ ok: boolean; token?: string; login?: string; error?: string }> {
  if (!mfEnabled) return { ok: false, error: "MF server not configured" }
  try {
    const res = await fetch(`${MF_SERVER}/admin/desktop-session`, {
      method: "POST",
      headers: adminHeaders(),
      body: JSON.stringify({ user_id: userId, hwid }),
      signal: AbortSignal.timeout(8000),
    })
    const data = (await res.json()) as { ok: boolean; token?: string; user?: { login?: string }; error?: string }
    if (!data.ok || !data.token) {
      console.log("[mf] desktop-session failed:", data.error ?? res.status)
      return { ok: false, error: data.error ?? "Could not sign in to the app." }
    }
    return { ok: true, token: data.token, login: data.user?.login }
  } catch (err) {
    console.log("[mf] desktop-session error:", err instanceof Error ? err.message : String(err))
    return { ok: false, error: "Server unavailable" }
  }
}

/**
 * Activates a subscription on the Media Forge server.
 * Called from the billing webhook when a checkout completes.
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
 * Called from the billing webhook when a subscription is cancelled.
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
