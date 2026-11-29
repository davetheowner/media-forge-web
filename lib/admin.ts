import "server-only"
import { headers } from "next/headers"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"

export const OWNER_EMAIL = "zentelandrei1@gmail.com"

export type AdminUser = typeof userTable.$inferSelect

/**
 * Returns the current user row if they are an admin or owner, otherwise null.
 * The owner email is always treated as an owner even if the role column drifts.
 */
export async function getAdminUser(): Promise<AdminUser | null> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return null

  const [row] = await db.select().from(userTable).where(eq(userTable.id, session.user.id)).limit(1)
  if (!row) return null

  const isPrivileged = row.role === "admin" || row.role === "owner" || row.email === OWNER_EMAIL
  return isPrivileged ? row : null
}

export function isOwner(u: { email: string; role?: string | null }): boolean {
  return u.role === "owner" || u.email === OWNER_EMAIL
}
