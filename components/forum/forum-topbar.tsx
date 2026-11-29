"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Search, Bell, Users, ChevronDown, User, Settings, LogOut, Loader2, MessageSquare } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { searchDiscussions } from "@/app/community/actions"
import { categoryLabel, initials } from "@/lib/forum"

interface SearchResult {
  id: string
  title: string
  category: string
  kind: string
}

export function ForumTopbar({
  user,
  unread = 0,
}: {
  user: { name: string | null; image: string | null; role: string | null }
  unread?: number
}) {
  const router = useRouter()
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setSearchOpen(true)
      }
      if (e.key === "Escape") setSearchOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 50)
  }, [searchOpen])

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [])

  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setResults([])
      return
    }
    setLoading(true)
    const t = setTimeout(async () => {
      const res = await searchDiscussions(q)
      setResults(res.results)
      setLoading(false)
    }, 250)
    return () => clearTimeout(t)
  }, [query])

  async function signOut() {
    try {
      await authClient.signOut()
      router.push("/")
      router.refresh()
    } catch (err) {
      console.error("Sign out error:", err)
    }
  }

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/profile"
          className="flex items-center gap-2 font-mono text-sm text-ink-secondary transition-colors hover:text-ink-emphasis"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Back to profile</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs text-ink-muted transition-colors hover:border-brand/40 hover:text-ink-secondary"
            aria-label="Search the forum"
          >
            <Search className="h-4 w-4" />
            <span className="hidden md:inline">Search</span>
            <kbd className="hidden rounded border border-border bg-background px-1.5 py-0.5 text-[10px] md:inline">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            className="relative rounded-lg border border-border bg-surface p-2 text-ink-secondary transition-colors hover:text-ink-emphasis"
            aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
          >
            <Bell className="h-4 w-4" />
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] font-semibold text-brand-foreground">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </button>

          <span className="hidden items-center gap-1.5 rounded-lg border border-brand/40 bg-brand/10 px-3 py-2 font-mono text-xs text-brand sm:flex">
            <Users className="h-3.5 w-3.5" />
            Members area
          </span>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-1.5 rounded-lg border border-border bg-surface py-1.5 pl-1.5 pr-2 transition-colors hover:border-brand/40"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <span className="grid h-6 w-6 place-items-center overflow-hidden rounded-full bg-brand text-[10px] font-semibold text-brand-foreground">
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image || "/placeholder.svg"} alt="" className="h-full w-full object-cover" />
                ) : (
                  initials(user.name)
                )}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-xl border border-border bg-surface-raised py-1 shadow-2xl"
              >
                <Link
                  href="/profile"
                  role="menuitem"
                  className="flex items-center gap-2 px-4 py-2.5 font-mono text-sm text-ink-primary transition-colors hover:bg-surface"
                  onClick={() => setMenuOpen(false)}
                >
                  <User className="h-4 w-4" /> Profile
                </Link>
                <Link
                  href="/profile"
                  role="menuitem"
                  className="flex items-center gap-2 px-4 py-2.5 font-mono text-sm text-ink-primary transition-colors hover:bg-surface"
                  onClick={() => setMenuOpen(false)}
                >
                  <Settings className="h-4 w-4" /> Settings
                </Link>
                <button
                  role="menuitem"
                  onClick={signOut}
                  className="flex w-full items-center gap-2 px-4 py-2.5 font-mono text-sm text-brand transition-colors hover:bg-brand/10"
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center p-3 pt-8 sm:p-4 sm:pt-24">
          <div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search the forum"
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-surface-raised shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-border px-4">
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin text-ink-muted" />
              ) : (
                <Search className="h-4 w-4 text-ink-muted" />
              )}
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search discussions and articles…"
                className="w-full bg-transparent py-4 font-mono text-sm text-ink-emphasis outline-none placeholder:text-ink-muted"
              />
              <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                Esc
              </kbd>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {query.trim().length < 2 ? (
                <p className="px-3 py-6 text-center font-mono text-xs text-ink-muted">Type at least 2 characters.</p>
              ) : results.length === 0 && !loading ? (
                <p className="px-3 py-6 text-center font-mono text-xs text-ink-muted">No results found.</p>
              ) : (
                results.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      setSearchOpen(false)
                      router.push(`/community/${r.id}`)
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface"
                  >
                    <MessageSquare className="h-4 w-4 shrink-0 text-ink-muted" />
                    <span className="min-w-0 flex-1 truncate font-mono text-sm text-ink-emphasis">{r.title}</span>
                    <span className="shrink-0 rounded-md border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
                      {categoryLabel(r.category)}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
