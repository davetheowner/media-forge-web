import "server-only"
import { createHmac } from "node:crypto"

/**
 * Signed links to files served by the download worker (download.mymediaforge.com,
 * code in the media-forge-server repo under download-worker/). The worker reads the
 * private R2 bucket and checks HMAC-SHA256(secret, "<key>:<exp>") before streaming.
 *
 * The current installer's key comes from the API's release manifest
 * (GET /updates/version -> installer_key), written by the desktop repo's release.py,
 * so a new release needs no change here.
 *
 * Env:
 *   DOWNLOAD_SIGNING_SECRET   shared with the worker (SIGNING_SECRET)
 *   DOWNLOAD_INSTALLER_KEY    fallback installer key if the API is unreachable
 *   DOWNLOAD_BASE_URL         optional, defaults to https://download.mymediaforge.com
 *   MEDIA_FORGE_SERVER_URL    API base, defaults to https://api.mymediaforge.com
 */
const SECRET = process.env.DOWNLOAD_SIGNING_SECRET ?? ""
const BASE_URL = (process.env.DOWNLOAD_BASE_URL || "https://download.mymediaforge.com").replace(/\/+$/, "")
const API_URL = (process.env.MEDIA_FORGE_SERVER_URL || "https://api.mymediaforge.com").replace(/\/+$/, "")
const FALLBACK_INSTALLER_KEY = process.env.DOWNLOAD_INSTALLER_KEY ?? ""

export const downloadsEnabled = Boolean(SECRET)

export async function getInstallerKey(): Promise<string> {
  try {
    const res = await fetch(`${API_URL}/updates/version`, { next: { revalidate: 60 } })
    if (res.ok) {
      const data = (await res.json()) as { installer_key?: string }
      if (data.installer_key) return data.installer_key
    }
  } catch (err) {
    console.error("[download] release manifest unavailable, using fallback", err)
  }
  return FALLBACK_INSTALLER_KEY
}

export function signDownloadUrl(key: string, ttlSeconds = 300): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds
  const sig = createHmac("sha256", SECRET).update(`${key}:${exp}`).digest("hex")
  const path = key.split("/").map(encodeURIComponent).join("/")
  return `${BASE_URL}/f/${path}?exp=${exp}&sig=${sig}`
}
