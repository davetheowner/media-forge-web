import Link from "next/link"
import { BrandMark } from "@/components/brand-logo"

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "Showcase", href: "/#showcase" },
      { label: "Pricing", href: "/#pricing" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Community", href: "/community" },
      { label: "Support", href: "/contact" },
      { label: "Sign in", href: "/sign-in" },
      { label: "Create account", href: "/sign-up" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Contact", href: "/contact" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Refund Policy", href: "/refund-policy" },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface/40">
      <div className="container mx-auto px-4 py-12 md:px-6">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2">
              <BrandMark size={32} />
              <span className="text-lg font-bold text-ink-emphasis">Media Forge</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-secondary">
              The secure automation toolkit for multi-account social distribution.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold text-ink-emphasis">{col.title}</h4>
              <ul className="mt-4 flex flex-col gap-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink-secondary transition-colors hover:text-brand"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
          <p className="font-mono text-xs text-ink-muted">
            © {new Date().getFullYear()} Media Forge. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="font-mono text-xs text-ink-muted transition-colors hover:text-ink-secondary">
              Privacy
            </Link>
            <Link href="/terms" className="font-mono text-xs text-ink-muted transition-colors hover:text-ink-secondary">
              Terms
            </Link>
            <Link href="/refund-policy" className="font-mono text-xs text-ink-muted transition-colors hover:text-ink-secondary">
              Refund Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
