"use server"

import { headers } from "next/headers"
import { eq, ilike, ne, and } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { mfRegisterUser } from "@/lib/mediaforge"

const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/

export async function setUsername(username: string): Promise<{ ok: boolean; error?: string }> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return { ok: false, error: "Not signed in." }
  }

  const trimmed = username.trim()

  if (!USERNAME_REGEX.test(trimmed)) {
    return { ok: false, error: "3-20 characters, letters, numbers, and underscores only." }
  }

  const [current] = await db
    .select({ username: userTable.username })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)

  if (current?.username) {
    return { ok: false, error: "Username is already set and cannot be changed." }
  }

  const [existing] = await db
    .select({ id: userTable.id })
    .from(userTable)
    .where(and(ilike(userTable.username, trimmed), ne(userTable.id, session.user.id)))
    .limit(1)

  if (existing) {
    return { ok: false, error: "This username is already taken." }
  }

  try {
    await db
      .update(userTable)
      .set({ username: trimmed, updatedAt: new Date() })
      .where(eq(userTable.id, session.user.id))
  } catch (err: any) {
    // Страховка на случай гонки двух одновременных запросов с одинаковым именем
    if (err?.code === "23505") {
      return { ok: false, error: "This username is already taken." }
    }
    throw err
  }

  // Sync the new username to the Media Forge desktop server (best-effort —
  // a server outage must never break the web onboarding flow).
  await mfRegisterUser({
    username: trimmed,
    email: session.user.email,
    // OAuth users have no password yet; send a placeholder — they'll set one
    // later via "Set Password" in the profile, which also updates MF.
    password: "",
  }).catch(() => {
    // ignore — MF sync failure is non-fatal
  })

  return { ok: true }
}
