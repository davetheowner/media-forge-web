import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { BrandMark } from "@/components/brand-logo"
import { RedeemKeyForm } from "@/components/redeem-key-form"

export const metadata: Metadata = {
  title: "Redeem an access key",
  robots: { index: false, follow: false },
}

/** /redeem?code=MF-... — staff send these links with access keys. */
export default async function RedeemPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code } = await searchParams
  const initialCode = typeof code === "string" ? code.slice(0, 32) : ""
  const selfPath = initialCode ? `/redeem?code=${encodeURIComponent(initialCode)}` : "/redeem"

  // New visitors create an account first (sign-up links to sign-in), then come back here.
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect(`/sign-up?redirect=${encodeURIComponent(selfPath)}`)

  const [dbUser] = await db
    .select({ username: userTable.username })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)
  if (!dbUser?.username) redirect(`/onboarding/username?redirect=${encodeURIComponent(selfPath)}`)

  return (
    <main className="grid-bg flex min-h-svh flex-col items-center justify-center px-4 py-16">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <BrandMark size={32} />
        <span className="text-lg font-bold text-ink-emphasis">Media Forge</span>
      </Link>
      <RedeemKeyForm initialCode={initialCode} />
    </main>
  )
}
