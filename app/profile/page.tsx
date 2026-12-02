import { redirect } from "next/navigation"
import { headers } from "next/headers"
import Link from "next/link"
import { ArrowLeft, Mail, ShieldCheck, CalendarClock, Crown, Users } from "lucide-react"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable, account as accountTable } from "@/lib/db/schema"
import { and, eq } from "drizzle-orm"
import { getPlan } from "@/lib/plans"
import { SignOutButton } from "@/components/sign-out-button"
import { ProfileEditForm } from "@/components/profile-edit-form"
import { CancelSubscription } from "@/components/cancel-subscription"
import { ManageBilling } from "@/components/manage-billing"
import { polar } from "@/lib/polar"

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export default async function ProfilePage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

const [[dbUser], credentialAccounts] = await Promise.all([
  db.select().from(userTable).where(eq(userTable.id, session.user.id)).limit(1),
  db
    .select({ id: accountTable.id })
    .from(accountTable)
    .where(and(eq(accountTable.userId, session.user.id), eq(accountTable.providerId, "credential")))
    .limit(1),
])

const hasPassword = credentialAccounts.length > 0

if (dbUser && !dbUser.username) {
  redirect("/onboarding/username?redirect=/profile")
}

// Record activity for the CRM "last active" column (best-effort).
await db.update(userTable).set({ lastActiveAt: new Date() }).where(eq(userTable.id, session.user.id))

  const u = dbUser ?? {
    ...session.user,
    username: null,
    bio: null,
    role: "user",
    subscriptionPlan: "free",
    hasSubscription: false,
  }

  // A subscription set to cancel shows its end date and a Resume button.
  let cancelsOn: string | null = null
  if (polar && dbUser?.polarSubscriptionId) {
    const sub = await polar.subscriptions.get(dbUser.polarSubscriptionId).catch(() => null)
    if (sub?.cancel_at_period_end && sub.current_period_end) {
      cancelsOn = new Date(sub.current_period_end).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    }
  }

  const isPrivileged =
    (dbUser?.role === "admin" || dbUser?.role === "owner" || u.email === "zentelandrei1@gmail.com")

  const joined = u.createdAt
    ? new Date(u.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "—"

  // Access-key plans run out on a date (Polar plans show theirs under Manage billing).
  const keyPlanEnds =
    u.hasSubscription && dbUser?.planExpiresAt && !dbUser.polarSubscriptionId
      ? new Date(dbUser.planExpiresAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
      : null

  const plan = getPlan(u.subscriptionPlan)
  const planName = plan?.name ?? "Free"
  const hasAccess = Boolean(u.hasSubscription)

  return (
    <main className="grid-bg min-h-svh px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 font-mono text-sm text-ink-secondary transition-colors hover:text-ink-emphasis"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
          <div className="flex items-center gap-3">
            {isPrivileged && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-lg border border-brand/40 bg-brand/10 px-3 py-2 font-mono text-sm text-brand transition-colors hover:bg-brand/20"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin CRM
              </Link>
            )}
            <SignOutButton className="border-line bg-surface font-mono text-sm text-ink-emphasis hover:bg-surface-raised" />
          </div>
        </div>

        <header className="flex flex-col items-center gap-4 rounded-2xl border border-line bg-surface-raised p-8 text-center sm:flex-row sm:text-left">
          <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-brand text-2xl font-semibold text-background">
            {u.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={u.image || "/placeholder.svg"} alt={u.name} className="h-full w-full object-cover" />
            ) : (
              initials(u.name || "MF")
            )}
          </div>
          <div className="flex-1">
            <h1 className="font-display text-3xl font-semibold text-ink-emphasis">{u.name}</h1>
            {u.username && <p className="mt-1 font-mono text-sm text-brand">@{u.username}</p>}
            <p className="mt-1 font-mono text-sm text-ink-secondary">{u.email}</p>
            {u.bio && <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-primary">{u.bio}</p>}
          </div>
          <span
            className={
              "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs " +
              (u.hasSubscription
                ? "border-brand/40 bg-brand/10 text-brand"
                : "border-line bg-surface text-ink-secondary")
            }
          >
            <Crown className="h-3.5 w-3.5" />
            {planName}
          </span>
        </header>

        <section className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2 text-ink-secondary">
              <Mail className="h-4 w-4 text-brand" />
              <span className="font-mono text-xs uppercase tracking-wider">Email</span>
            </div>
            <p className="mt-2 font-mono text-sm text-ink-emphasis">{u.email}</p>
          </div>

          <div className="rounded-xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2 text-ink-secondary">
              <ShieldCheck className="h-4 w-4 text-brand" />
              <span className="font-mono text-xs uppercase tracking-wider">Status</span>
            </div>
            <p className="mt-2 font-mono text-sm text-ink-emphasis">{u.emailVerified ? "Verified" : "Active"}</p>
          </div>

<div className="rounded-xl border border-line bg-surface p-5">
  <div className="flex items-center gap-2 text-ink-secondary">
    <Crown className="h-4 w-4 text-brand" />
    <span className="font-mono text-xs uppercase tracking-wider">Plan</span>
  </div>
  <div className="mt-2 flex items-center justify-between">
    <p className="font-mono text-sm text-ink-emphasis">
      {planName}
      {keyPlanEnds && <span className="ml-2 text-ink-muted">until {keyPlanEnds}</span>}
      {!u.hasSubscription && (
        <>
          <Link href="/#pricing" className="ml-2 text-brand hover:underline">
            Upgrade
          </Link>
          <Link href="/redeem" className="ml-3 text-ink-secondary hover:text-ink-emphasis hover:underline">
            Redeem a key
          </Link>
        </>
      )}
    </p>
    {u.hasSubscription && dbUser?.polarSubscriptionId && (
      <div className="flex flex-col items-end gap-2">
        <CancelSubscription planName={planName} cancelsOn={cancelsOn} />
        <ManageBilling />
      </div>
    )}
    {!u.hasSubscription && dbUser?.polarCustomerId && <ManageBilling />}
  </div>
</div>
          <div className="rounded-xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2 text-ink-secondary">
              <CalendarClock className="h-4 w-4 text-brand" />
              <span className="font-mono text-xs uppercase tracking-wider">Member since</span>
            </div>
            <p className="mt-2 font-mono text-sm text-ink-emphasis">{joined}</p>
          </div>
        </section>

        <ProfileEditForm
          initialName={u.name ?? ""}
          initialUsername={u.username ?? ""}
          initialBio={u.bio ?? ""}
          initialImage={u.image ?? ""}
          hasPassword={hasPassword}
        />

        <div className="mt-6 rounded-2xl border border-line bg-surface-raised p-8">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-brand" />
            <h2 className="font-display text-xl font-semibold text-ink-emphasis">Community</h2>
          </div>
          <p className="mt-2 font-mono text-sm leading-relaxed text-ink-secondary">
            {hasAccess
              ? "You have full access to the Media Forge operators community. Share tactics and get help from top distributors."
              : "The gated community is available to subscribers. Upgrade to join operator-only discussions."}
          </p>
          <Link
            href={hasAccess ? "/community" : "/#pricing"}
            className="mt-5 inline-flex h-11 items-center rounded-lg bg-ink-emphasis px-5 font-mono text-sm font-medium text-background transition-colors hover:bg-ink-emphasis/90"
          >
            {hasAccess ? "Open community" : "Unlock community"}
          </Link>
        </div>
      </div>
    </main>
  )
}
