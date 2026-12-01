"use server"

import { headers } from "next/headers"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { usernameError, usernameTaken } from "@/lib/username"

export async function setUsername(username: string): Promise<{ ok: boolean; error?: string }> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return { ok: false, error: "Not signed in." }
  }

  const trimmed = username.trim().replace(/^@/, "")

  const invalid = usernameError(trimmed)
  if (invalid) return { ok: false, error: invalid }

  const [current] = await db
    .select({ username: userTable.username })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)

  if (current?.username) {
    return { ok: false, error: "Username is already set and cannot be changed." }
  }

  if (await usernameTaken(trimmed, session.user.id)) {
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

  // The desktop server reads the same user table, so there is nothing to sync.
  return { ok: true }
}
