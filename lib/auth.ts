import { betterAuth } from "better-auth"
import { pool, db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { emailEnabled, sendVerificationEmail, sendPasswordResetEmail } from "@/lib/email"

// Google OAuth's redirect URI must be a fixed value registered in the Google
// Cloud Console — it can't vary per-request like the app's own baseURL can.
// So this stays pinned to a single canonical origin on purpose.
const CANONICAL_ORIGIN =
  process.env.BETTER_AUTH_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.V0_RUNTIME_URL)

// helper: turn a possibly-full URL into a bare host for allowedHosts entries
function toHost(value?: string) {
  if (!value) return undefined
  try {
    return new URL(value.includes("://") ? value : `https://${value}`).host
  } catch {
    return undefined
  }
}

export const auth = betterAuth({
  database: pool,
  user: {
    additionalFields: {
      username: { type: "string", required: false, input: true },
      leadId: { type: "number", required: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Assign a sequential lead id to every new user for the CRM.
        before: async (userData) => {
          const rows = await db.select({ leadId: userTable.leadId }).from(userTable)
          const nextLeadId = rows.reduce((max, r) => Math.max(max, r.leadId ?? 0), 0) + 1
          return { data: { ...userData, leadId: nextLeadId } }
        },
      },
    },
  },
  // Dynamic base URL: resolves per-request from the incoming host instead of
  // a single static value. This is what makes password-reset / verification
  // links point back to the SAME origin the request actually came from
  // (preview vs prod), instead of always landing on whichever env var wins
  // the ?? chain.
  // NOTE: deliberately NOT using "*.vercel.app" / "*.vusercontent.net"
  // wildcards here. Those are shared platform domains — anyone can get a
  // free subdomain on them, so trusting the wildcard means trusting an
  // attacker-controlled host if they forge the Host header (classic
  // password-reset-link poisoning). Vercel/v0 already expose the exact
  // hostname of the CURRENT deployment via env vars, so we only trust that
  // specific value — same dynamic behavior per deployment, no open wildcard.
  baseURL: {
    allowedHosts: [
      "localhost:3000",
      "127.0.0.1:3000",
      "mymediaforge.com",
      "www.mymediaforge.com",
      toHost(process.env.BETTER_AUTH_URL),
      toHost(process.env.NEXT_PUBLIC_APP_URL),
      toHost(process.env.VERCEL_URL),
      toHost(process.env.VERCEL_PROJECT_PRODUCTION_URL),
      toHost(process.env.V0_RUNTIME_URL),
    ].filter((v): v is string => Boolean(v)),
    // Only used if the incoming host doesn't match anything above.
    // Throwing instead of silently falling back to prod is usually safer,
    // but kept as a net so nothing hard-breaks during rollout.
    fallback: CANONICAL_ORIGIN,
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: !emailEnabled,
    requireEmailVerification: emailEnabled,
    sendResetPassword: async ({ user, url }) => {
      await sendPasswordResetEmail({ to: user.email, url })
    },
  },
  emailVerification: {
    sendOnSignUp: emailEnabled,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendVerificationEmail({ to: user.email, url })
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      // Deliberately NOT dynamic — Google rejects any redirect_uri that
      // isn't exactly registered in the console, so this must stay pinned
      // to the one canonical origin you've actually registered there.
      redirectURI: `${CANONICAL_ORIGIN}/api/auth/callback/google`,
    },
  },
  // trustedOrigins is no longer needed for the hosts above — allowedHosts is
  // automatically merged into trustedOrigins by the dynamic baseURL feature.
  // Kept here only in case you have origins that shouldn't be allowedHosts
  // (e.g. a separate marketing domain that calls the API but never serves it).
  trustedOrigins: [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ],
  advanced: {
    // sameSite: "none" was previously applied unconditionally, including in
    // production. That's broader than needed (only preview iframes require
    // it) and weakens cookie handling for real users for no reason.
    defaultCookieAttributes: {
      sameSite: process.env.V0_RUNTIME_URL ? ("none" as const) : ("lax" as const),
      secure: true,
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
})