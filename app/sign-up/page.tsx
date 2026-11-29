import { Suspense } from "react"
import { redirect } from "next/navigation"
import { headers } from "next/headers"
import Link from "next/link"
import { auth } from "@/lib/auth"
import { AuthForm } from "@/components/auth-form"
import { BrandMark } from "@/components/brand-logo" // 1. Импортируем логотип

export default async function SignUpPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) redirect("/profile")

  return (
    <main className="grid-bg flex min-h-svh flex-col items-center justify-center px-4 py-16">
      <Link
        href="/"
        className="mb-8 flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-ink-emphasis"
      >
        {/* 2. Поставили BrandMark вместо красного плашки с MF */}
        <BrandMark size={28} />
        Media Forge
      </Link>
      <Suspense fallback={<div className="h-96 w-full max-w-md rounded-2xl border border-line bg-surface-raised" />}>
        <AuthForm mode="sign-up" />
      </Suspense>
    </main>
  )
}
