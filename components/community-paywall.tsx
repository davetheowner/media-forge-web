import Link from "next/link"
import { Lock, Check, ArrowLeft } from "lucide-react"

const PERKS = [
  "Operator-only discussion threads",
  "Direct help from top distributors",
  "Battle-tested fingerprinting playbooks",
  "Early access to new distribution tactics",
]

export function CommunityPaywall({ signedIn }: { signedIn: boolean }) {
  return (
    <main className="grid-bg flex min-h-svh flex-col items-center justify-center px-4 py-16">
      <Link
        href="/"
        className="mb-8 flex items-center gap-2 font-mono text-sm text-ink-secondary transition-colors hover:text-ink-emphasis"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>

      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-brand/30 bg-surface-raised ring-1 ring-brand/20">
        <div className="border-b border-line bg-surface p-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand/15">
            <Lock className="h-6 w-6 text-brand" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink-emphasis text-balance">
            The operators community is members-only
          </h1>
          <p className="mt-3 font-mono text-sm leading-relaxed text-ink-secondary">
            This closed forum is reserved for active Media Forge subscribers. Join to trade tactics with the operators
            dominating social traffic.
          </p>
        </div>

        <div className="p-8">
          <ul className="flex flex-col gap-3">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
                  <Check className="size-3.5" />
                </span>
                <span className="text-sm text-ink-primary">{perk}</span>
              </li>
            ))}
          </ul>

          <Link
            href="/#pricing"
            className="mt-8 flex h-12 items-center justify-center rounded-lg bg-brand font-mono text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand/90"
          >
            View plans &amp; subscribe
          </Link>
          {!signedIn && (
            <p className="mt-4 text-center font-mono text-xs text-ink-muted">
              Already a member?{" "}
              <Link href="/sign-in" className="text-brand hover:underline">
                Sign in
              </Link>
            </p>
          )}
        </div>
      </div>
    </main>
  )
}
