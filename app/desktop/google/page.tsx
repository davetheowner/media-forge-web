import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { BrandMark } from "@/components/brand-logo"
import { DesktopGoogleFinish, DesktopGoogleStart } from "@/components/desktop-google"
import { validHwid, validState } from "./params"

export const metadata: Metadata = {
  title: "Sign in to the app",
  robots: { index: false, follow: false },
}

/**
 * "Continue with Google" in the desktop app opens this page in the browser:
 * sign in with Google on the site (choosing a username if the account is new),
 * then the page hands a desktop session to the app's local server.
 */
export default async function DesktopGooglePage({
  searchParams,
}: {
  searchParams: Promise<{ hwid?: string; state?: string }>
}) {
  const params = await searchParams
  const hwid = validHwid(params.hwid)
  const state = validState(params.state)

  const shell = (children: React.ReactNode) => (
    <main className="grid-bg flex min-h-svh flex-col items-center justify-center px-4 py-16">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <BrandMark size={32} />
        <span className="text-lg font-bold text-ink-emphasis">Media Forge</span>
      </Link>
      {children}
    </main>
  )

  if (!hwid || !state) {
    return shell(
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface-raised p-8 text-center">
        <h1 className="text-2xl font-bold text-ink-emphasis">Link expired</h1>
        <p className="mt-2 font-mono text-sm text-ink-secondary">
          Click &ldquo;Continue with Google&rdquo; in the Media Forge app again.
        </p>
      </div>,
    )
  }

  const selfPath = `/desktop/google?${new URLSearchParams({ hwid, state }).toString()}`
  // New Google accounts choose a username on the way back (the app signs in by username).
  const afterGoogle = `/onboarding/username?redirect=${encodeURIComponent(selfPath)}`

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return shell(<DesktopGoogleStart callbackURL={afterGoogle} />)

  const [dbUser] = await db
    .select({ username: userTable.username })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1)
  if (!dbUser?.username) redirect(afterGoogle)

  return shell(
    <DesktopGoogleFinish
      hwid={hwid}
      state={state}
      name={`@${dbUser.username}`}
      email={session.user.email}
      restartURL={selfPath}
    />,
  )
}
