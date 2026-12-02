import type React from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { getAdminUser } from "@/lib/admin"
import { BrandMark } from "@/components/brand-logo"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdminUser()
  if (!admin) redirect("/sign-in?redirect=/admin")

  return (
    <div className="min-h-svh bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <Link href="/admin" className="flex items-center gap-2">
              <BrandMark size={28} />
              <span className="font-display text-lg font-semibold tracking-tight text-ink-emphasis">CRM</span>
            </Link>
            <nav className="hidden gap-6 sm:flex">
              <Link
                href="/admin"
                className="font-mono text-sm text-ink-primary transition-colors hover:text-ink-emphasis"
              >
                Dashboard
              </Link>
              <Link
                href="/admin/keys"
                className="font-mono text-sm text-ink-primary transition-colors hover:text-ink-emphasis"
              >
                Access keys
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden font-mono text-sm text-ink-secondary sm:inline">{admin.email}</span>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 font-mono text-sm text-ink-primary transition-colors hover:bg-surface"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to site
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">{children}</main>
    </div>
  )
}
