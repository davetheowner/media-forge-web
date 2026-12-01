"use server"

import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { mfIssueDesktopSession } from "@/lib/mediaforge"
import { validHwid } from "./params"

/** Issues a desktop session for the signed-in site account, bound to this device. */
export async function issueDesktopSession(
  rawHwid: string,
): Promise<{ ok: true; token: string; login: string } | { ok: false; error: string }> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return { ok: false, error: "Your session on the site has ended. Reload the page." }

  const hwid = validHwid(rawHwid)
  if (!hwid) return { ok: false, error: "This link is invalid. Start again from the app." }

  const res = await mfIssueDesktopSession(session.user.id, hwid)
  if (!res.ok || !res.token || !res.login) {
    return { ok: false, error: res.error ?? "Could not sign in to the app. Please try again." }
  }
  return { ok: true, token: res.token, login: res.login }
}
