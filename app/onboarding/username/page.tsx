import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { eq } from "drizzle-orm"
import Link from "next/link"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { ChooseUsernameForm } from "@/components/choose-username-form"
import { BrandMark } from "@/components/brand-logo"

function safeTarget(raw: string | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/profile"
  return raw
}

export default async function ChooseUsernamePage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>
}) {
  const params = await searchParams
  const target = safeTarget(params.redirect)

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  const [dbUser] = await db
    .select({ username: userTable.username })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)

  if (dbUser?.username) redirect(target)

  return (
    <main className="grid-bg flex min-h-svh flex-col items-center justify-center px-4 py-16">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <BrandMark size={32} />
        <span className="text-lg font-bold text-ink-emphasis">Media Forge</span>
      </Link>
      <ChooseUsernameForm redirectTo={target} />
    </main>
  )
}