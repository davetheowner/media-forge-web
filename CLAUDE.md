# Media Forge — website

Next.js 16 (App Router) site at https://www.mymediaforge.com. Marketing pages, accounts,
billing, community forum, admin CRM. Part of a three-folder product:

| Folder | What | Hosting |
|---|---|---|
| `Media Forge Web` (this) | site, Better Auth, billing, CRM | Vercel `media-forge-website`, auto-deploys from `main` |
| `Media Forge Server` | FastAPI desktop API (auth, vault, updates) | Vercel `media-forge-api`, api.mymediaforge.com |
| `social_uploader_v12_desktop_final` | Windows desktop app (Flask + PySide6) | built locally, shipped via `release.py` |

The site and the API share **one Neon Postgres database** (project `steep-heart-53040829`).
The `"user"` table is read by both: the desktop server reads `hasSubscription`,
`subscriptionPlan` and `planExpiresAt` straight from it, so the site never "syncs" a plan
to the desktop — writing the row is enough.

## Commands

- `pnpm dev` — must run on port 3000 (Better Auth trusted hosts). `.env.local` has no
  `DATABASE_URL`; for a local DB use a Neon branch and a throwaway `.env.development.local`.
- `npx tsc --noEmit -p .` — type check (there is no working ESLint config).
- Deploy = push to `main`. There is no staging.

## Layout

- `lib/auth.ts` — Better Auth (email+password, Google). Google's redirect URI is pinned to
  the canonical origin on purpose. Usernames are validated in `databaseHooks`, never via
  Better Auth's update-user.
- `lib/db/schema.ts` — Drizzle schema. Migrations are applied by hand (SQL on Neon), there is
  no drizzle-kit setup. Column names are camelCase in quotes (`"hasSubscription"`).
- `lib/polar.ts`, `lib/billing.ts`, `app/api/billing/*`, `app/api/polar/webhook` — payments
  via Polar.sh (merchant of record). Stripe was removed. The webhook re-reads the subscription
  from Polar and writes the user row (`syncSubscription`).
- `lib/seats.ts` — 1000 paid seats. Taken = running paid plans + unused access keys.
  Checkout refuses new subscriptions when full. Hero shows the counter (revalidates every 5 min).
- `lib/access-keys.ts`, `app/admin/keys`, `app/redeem` — staff-generated keys (`MF-XXXX-XXXX-XXXX`).
  An unused key holds a seat; redeeming moves the seat to the account (single transaction).
- `lib/mediaforge.ts` — calls the API's `/admin/*` endpoints with `MEDIA_FORGE_API_KEY`
  (must equal the server's `MF_ADMIN_API_KEY`).
- `app/desktop/google` — Google sign-in for the desktop app: signs in on the site, gets a
  desktop session from the API (`/admin/desktop-session`) and form-POSTs it to the app's
  local server `http://127.0.0.1:5000/api/auth/google/callback` with a one-time `state`.
- `app/admin` — CRM (owner/admin roles, owner email in `lib/admin.ts`).
- Hero visuals: `components/hero-globe.tsx`, `components/hero-liquid.tsx` (WebGL2). The desktop
  sign-in screen uses a plain-JS port of the same two (`static/auth-visuals.js` there).
- Link preview image: `public/og-cover.png` (1200×630). `public/og-image.png` is the same
  picture under the old name for cached links.

## Rules

- Never print secrets (env values, tokens, connection strings). Move them with CLI piping.
- Don't enter passwords, card numbers or API keys into any page.
- Deleting Vercel env vars, publishing desktop releases and deleting Neon branches need the
  owner's explicit OK in chat.
- The owner writes in Russian; answer in Russian.
