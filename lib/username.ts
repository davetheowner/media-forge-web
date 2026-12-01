import "server-only"
import { and, ne, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"

/**
 * One rule for every place a username is set (sign-up, onboarding, profile, CRM).
 * No "@": the desktop server resolves a login containing "@" as an email, so a
 * username must never look like one. Uniqueness is case-insensitive because the
 * server matches usernames case-insensitively.
 */
export const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/
export const USERNAME_RULE = "3-20 characters: letters, numbers and underscores."

const RESERVED = new Set([
  "admin", "administrator", "owner", "moderator", "mod", "staff", "support", "help",
  "mediaforge", "media_forge", "official", "system", "root", "security", "billing",
])

/** Returns an error message, or null when the username is acceptable. */
export function usernameError(username: string): string | null {
  if (!USERNAME_RE.test(username)) return `Username must be ${USERNAME_RULE}`
  if (RESERVED.has(username.toLowerCase())) return "That username is reserved."
  return null
}

export async function usernameTaken(username: string, exceptUserId?: string): Promise<boolean> {
  const sameName = sql`lower(${userTable.username}) = lower(${username})`
  const [row] = await db
    .select({ id: userTable.id })
    .from(userTable)
    .where(exceptUserId ? and(sameName, ne(userTable.id, exceptUserId)) : sameName)
    .limit(1)
  return Boolean(row)
}
