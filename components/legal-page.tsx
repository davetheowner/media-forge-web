import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowLeft } from "lucide-react"
import { BrandMark } from "@/components/brand-logo"

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string
  updated: string
  children: ReactNode
}) {
  return (
    <main className="grid-bg min-h-svh px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 font-mono text-sm text-ink-secondary transition-colors hover:text-ink-emphasis"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
          <Link href="/" className="flex items-center gap-2">
            
            {/* Оставили только размер, убрали фон и рамку */}
            <BrandMark size={28} />
            
            <span className="font-display text-base font-semibold text-ink-emphasis">Media Forge</span>
          </Link>
        </div>

        <header className="mb-8 border-b border-line pb-6">
          <h1 className="font-display text-4xl font-semibold text-ink-emphasis text-balance">{title}</h1>
          <p className="mt-2 font-mono text-xs text-ink-muted">Last updated: {updated}</p>
        </header>

        <div className="flex flex-col gap-6 text-sm leading-relaxed text-ink-primary [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink-emphasis [&_p]:text-ink-secondary [&_a]:text-brand [&_a]:underline">
          {children}
        </div>
      </div>
    </main>
  )
}