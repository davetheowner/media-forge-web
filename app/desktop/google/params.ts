// Query parameters the desktop app puts on /desktop/google.

/** The desktop's local server: the session is handed to it, never to another host. */
export const DESKTOP_CALLBACK_URL = "http://127.0.0.1:5000/api/auth/google/callback"

/** Device id: the motherboard or disk serial, printable ASCII. */
export function validHwid(raw: unknown): string | null {
  if (typeof raw !== "string") return null
  const hwid = raw.trim()
  return /^[\x20-\x7e]{1,128}$/.test(hwid) ? hwid : null
}

/** One-time value the desktop app checks when the session comes back. */
export function validState(raw: unknown): string | null {
  return typeof raw === "string" && /^[A-Za-z0-9_-]{16,128}$/.test(raw) ? raw : null
}
