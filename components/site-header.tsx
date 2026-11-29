"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Menu, X } from "lucide-react"
import { BrandMark } from "@/components/brand-logo"
import { cn } from "@/lib/utils"
import { useSession } from "@/lib/auth-client"

const NAV: { label: string; href: string; route?: boolean }[] = [
  { label: "Features", href: "#features" },
  { label: "Showcase", href: "#showcase" },
  { label: "Community", href: "/community", route: true },
  { label: "Pricing", href: "#pricing" },
  { label: "Download", href: "/download", route: true },
  { label: "FAQ", href: "#faq" },
]

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const { data: session, isPending } = useSession()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [mounted])

  const user = session?.user

  return (
    <header
      className={cn(
        "fixed top-0 z-50 w-full border-b transition-colors duration-300",
        scrolled ? "border-border bg-background/80 backdrop-blur-md" : "border-transparent",
      )}
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="group z-10 flex items-center gap-2 transition-colors">
          <BrandMark size={32} className="transition-transform duration-300 group-hover:scale-110" />
          <span className="text-xl font-bold tracking-tight text-ink-emphasis">Media Forge</span>
        </Link>

        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex">
          {NAV.map((item) =>
            item.route ? (
              <Link
                key={item.label}
                href={item.href}
                className="text-base font-medium text-ink-primary transition-colors hover:text-brand"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.href}
                className="text-base font-medium text-ink-primary transition-colors hover:text-brand"
              >
                {item.label}
              </a>
            ),
          )}
        </nav>

        <div className="z-10 flex items-center gap-3">
          {!isPending && user ? (
            <div className="hidden items-center gap-3 sm:flex">
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-lg border border-border bg-surface py-1.5 pl-1.5 pr-3 transition-colors hover:border-brand/40"
              >
                <span className="grid size-7 place-items-center overflow-hidden rounded-full bg-brand text-xs font-semibold text-background">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image || "/placeholder.svg"} alt={user.name} className="size-full object-cover" />
                  ) : (
                    initials(user.name || "MF")
                  )}
                </span>
                <span className="max-w-28 truncate text-sm font-medium text-ink-emphasis">{user.name}</span>
              </Link>
            </div>
          ) : (
            <Link
              href="/sign-in"
              className="hidden text-sm font-medium text-ink-primary transition-colors hover:text-brand sm:block"
            >
              Sign in
            </Link>
          )}

          <button
            type="button"
            aria-label="Toggle menu"
            className="rounded-lg p-2 text-ink-primary lg:hidden"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background/95 px-4 py-4 backdrop-blur-md lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV.map((item) =>
              item.route ? (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-2 py-3 text-base font-medium text-ink-primary hover:bg-surface"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-2 py-3 text-base font-medium text-ink-primary hover:bg-surface"
                >
                  {item.label}
                </a>
              ),
            )}
            {!isPending && user ? (
              <Link
                href="/profile"
                onClick={() => setOpen(false)}
                className="rounded-md px-2 py-3 text-base font-medium text-ink-primary hover:bg-surface"
              >
                My profile
              </Link>
            ) : (
              <Link
                href="/sign-in"
                onClick={() => setOpen(false)}
                className="rounded-md px-2 py-3 text-base font-medium text-ink-primary hover:bg-surface"
              >
                Sign in
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
