import { Suspense } from "react"
import Link from "next/link"
import { VerifyEmailClient } from "@/components/verify-email-client"

export default function VerifyEmailPage() {
  return (
    <main className="grid-bg flex min-h-svh flex-col items-center justify-center px-4 py-16">
      <Link
        href="/"
        className="mb-8 flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-ink-emphasis"
      >
        <span className="grid h-7 w-7 place-items-center rounded-md bg-brand text-background">MF</span>
        Media Forge
      </Link>
      <Suspense fallback={null}>
        <VerifyEmailClient />
      </Suspense>
    </main>
  )
}
