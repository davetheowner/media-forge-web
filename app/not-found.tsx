import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, Home, Search } from "lucide-react"
import { BrandMark } from "@/components/brand-logo"

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <main className="grid-bg flex min-h-svh flex-col items-center justify-center px-4 py-16">
      {/* Logo */}
      <Link href="/" className="mb-12 flex items-center gap-2">
        <BrandMark size={28} />
        <span className="font-display text-lg font-semibold tracking-tight text-ink-emphasis">Media Forge</span>
      </Link>

      {/* Error code */}
      <p className="font-mono text-[96px] font-bold leading-none text-brand/20 select-none sm:text-[128px]">404</p>

      <div className="mt-6 text-center">
        <h1 className="font-display text-3xl font-semibold text-ink-emphasis">Page not found</h1>
        <p className="mt-3 max-w-sm font-mono text-sm leading-relaxed text-ink-secondary">
          The page you&apos;re looking for doesn&apos;t exist or has been moved. Check the URL or head back home.
        </p>
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 rounded-lg bg-ink-emphasis px-6 py-3 font-mono text-sm font-semibold text-background transition-colors hover:bg-ink-primary"
        >
          <Home className="size-4" />
          Back to home
        </Link>
        <Link
          href="/#pricing"
          className="flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-6 py-3 font-mono text-sm font-semibold text-ink-primary transition-colors hover:border-brand/40 hover:text-ink-emphasis"
        >
          <Search className="size-4" />
          View pricing
        </Link>
      </div>

      {/* Quick links */}
      <nav className="mt-12 flex flex-wrap justify-center gap-x-6 gap-y-2">
        {[
          { href: "/sign-in", label: "Sign in" },
          { href: "/sign-up", label: "Sign up" },
          { href: "/download", label: "Download" },
          { href: "/community", label: "Community" },
          { href: "/contact", label: "Contact" },
        ].map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-ink-emphasis"
          >
            <ArrowLeft className="size-3 rotate-180" />
            {label}
          </Link>
        ))}
      </nav>
    </main>
  )
}
