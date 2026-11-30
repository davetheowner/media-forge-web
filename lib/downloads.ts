import "server-only"
import { createHmac } from "node:crypto"

/**
 * Signed links to files served by the download worker (download.mymediaforge.com,
 * code in the media-forge-server repo under download-worker/). The worker reads the
 * private R2 bucket and checks HMAC-SHA256(secret, "<key>:<exp>") before streaming.
 *
 * Env:
 *   DOWNLOAD_SIGNING_SECRET   shared with the worker (SIGNING_SECRET)
 *   DOWNLOAD_INSTALLER_KEY    object key of the current installer, e.g. "MediaForge_v1.2_Setup.exe"
 *   DOWNLOAD_BASE_URL         optional, defaults to https://download.mymediaforge.com
 */
const SECRET = process.env.DOWNLOAD_SIGNING_SECRET ?? ""
const BASE_URL = (process.env.DOWNLOAD_BASE_URL || "https://download.mymediaforge.com").replace(/\/+$/, "")
export const INSTALLER_KEY = process.env.DOWNLOAD_INSTALLER_KEY ?? ""

export const downloadsEnabled = Boolean(SECRET && INSTALLER_KEY)

export function signDownloadUrl(key: string, ttlSeconds = 300): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds
  const sig = createHmac("sha256", SECRET).update(`${key}:${exp}`).digest("hex")
  const path = key.split("/").map(encodeURIComponent).join("/")
  return `${BASE_URL}/f/${path}?exp=${exp}&sig=${sig}`
}
