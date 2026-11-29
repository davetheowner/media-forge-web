import "server-only"

const SU_AUTH_URL = process.env.SU_AUTH_URL || process.env.MF_SERVER_URL
const SU_AUTH_API_KEY = process.env.SU_AUTH_API_KEY || process.env.MF_ADMIN_API_KEY

// Server-to-server sync is only active when the desktop backend is configured.
export const syncEnabled = Boolean(SU_AUTH_URL && SU_AUTH_API_KEY)

export interface SyncPayload {
  old_email?: string
  email?: string
  login?: string
  password?: string
  name?: string
  username?: string
  has_subscription?: boolean
  subscription_plan?: string | null
}

/**
 * Sends a server-to-server POST to Media Forge Server (FastAPI).
 * Fails softly: a sync outage must never break the web signup/checkout flow.
 */
export async function syncToDesktop(payload: SyncPayload): Promise<boolean> {
  if (!syncEnabled) {
    console.log("[v0] SU_AUTH/MF_SERVER not configured — skipping desktop sync", payload.email ?? payload.old_email)
    return false
  }

  const username = payload.username || payload.login || payload.email || payload.old_email
  if (!username) return false

  try {
    const headers = {
      "Content-Type": "application/json",
      "X-API-Key": SU_AUTH_API_KEY as string,
    }

    let success = true

    // 1. Если передали пароль — меняем пароль на Media Forge Server и сбрасываем сессии клиентов
    if (payload.password) {
      const res = await fetch(`${SU_AUTH_URL}/admin/change-password`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          username: username,
          new_password: payload.password,
        }),
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) {
        console.log("[v0] Password sync responded with status", res.status)
        success = false
      }
    }

    // 2. Если менялась подписка — обновляем статус подписки на сервере
    if (payload.has_subscription !== undefined || payload.subscription_plan !== undefined) {
      const endpoint = payload.has_subscription === false ? "/admin/deactivate" : "/admin/activate"
      const body = payload.has_subscription === false 
        ? { username } 
        : { username, plan: payload.subscription_plan || "pro" }

      const res = await fetch(`${SU_AUTH_URL}${endpoint}`, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) {
        console.log("[v0] Subscription sync responded with status", res.status)
        success = false
      }
    }

    return success
  } catch (err) {
    console.log("[v0] Desktop sync failed:", err instanceof Error ? err.message : String(err))
    return false
  }
}
