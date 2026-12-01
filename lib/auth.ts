import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { sql } from "drizzle-orm"
import { pool, db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"
import { usernameError, usernameTaken } from "@/lib/username"
import { betterAuthRateLimitStorage } from "@/lib/rate-limit-db"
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
        before: async (userData) => {
          // The sign-up API accepts `username` straight from the request body, so it
          // is validated here, not only in the form. A free-form username (e.g. equal
          // to someone's email) used to resolve to another account on the desktop server.
          const raw = (userData as { username?: unknown }).username
          let username: string | null = null
          if (typeof raw === "string" && raw.trim()) {
            username = raw.trim().replace(/^@/, "")
            const error = usernameError(username)
            if (error) throw new APIError("BAD_REQUEST", { message: error })
            if (await usernameTaken(username)) {
              throw new APIError("BAD_REQUEST", { message: "That username is already taken." })
            }
          }
          // Sequential lead id for the CRM.
          const [{ maxLeadId }] = await db
            .select({ maxLeadId: sql<number>`coalesce(max(${userTable.leadId}), 0)` })
            .from(userTable)
          return { data: { ...userData, username, leadId: Number(maxLeadId) + 1 } }
        },
      },
      update: {
        // Usernames change only through our own validated routes (onboarding, profile,
        // CRM), never through Better Auth's public update-user endpoint.
        before: async (data) => {
          const { username: _ignored, ...rest } = data as Record<string, unknown>
          return { data: rest }
        },
      },
    },
  },
  // Stored in Postgres so the limit holds across all serverless instances
  // (Better Auth's default memory store counts per instance).
  rateLimit: {
    enabled: process.env.NODE_ENV === "production",
    window: 60,
    max: 100,
    customStorage: betterAuthRateLimitStorage,
    customRules: {
      "/sign-in/email": { window: 60, max: 10 },
      "/sign-up/email": { window: 60, max: 5 },
      "/request-password-reset": { window: 60, max: 5 },
      "/reset-password": { window: 60, max: 5 },
      "/send-verification-email": { window: 60, max: 3 },
      "/change-password": { window: 60, max: 5 },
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