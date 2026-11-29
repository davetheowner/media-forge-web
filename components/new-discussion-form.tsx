"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createDiscussion } from "@/app/community/actions"
import { CATEGORIES, categoryBySlug, canManage, canModerate } from "@/lib/forum"
import { RichEditor } from "@/components/forum/rich-editor"

const inputClass =
  "w-full rounded-lg border border-line bg-surface px-4 py-3 font-mono text-sm text-ink-emphasis placeholder:text-ink-muted outline-none transition-colors focus:border-brand"

export function NewDiscussionForm({
  role,
  defaultCategory = "general",
  articleMode = false,
  label,
}: {
  role: string | null
  defaultCategory?: string
  articleMode?: boolean
  label?: string
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [category, setCategory] = useState(articleMode ? "learning" : defaultCategory)
  const [bodyValue, setBodyValue] = useState("")
  const formRef = useRef<HTMLFormElement>(null)

  // Categories this user is allowed to post in.
  const options = CATEGORIES.filter((c) => {
    if (articleMode) return c.articles ? canModerate(role) : false
    if (c.articles) return false // articles are created from the articles tab
    if (c.staffOnly) return canManage(role)
    return true
  })

  async function action(formData: FormData) {
    setError(null)
    setPending(true)
    formData.set("category", category)
    formData.set("content", bodyValue)
    const res = await createDiscussion(formData)
    setPending(false)
    if (res?.error) {
      setError(res.error)
      return
    }
    formRef.current?.reset()
    setOpen(false)
    if (res?.id) router.push(`/community/${res.id}`)
  }

  const selected = categoryBySlug(category)
  const isArticle = !!selected?.articles

  // Signal to the page that the article modal is open so the right rail hides
  useEffect(() => {
    if (open && isArticle) {
      document.body.setAttribute("data-article-modal", "open")
    } else {
      document.body.removeAttribute("data-article-modal")
    }
    return () => document.body.removeAttribute("data-article-modal")
  }, [open, isArticle])

  if (!open) {
    return (
      <Button
        onClick={() => setOpen(true)}
        className="h-11 w-full gap-2 bg-brand px-5 font-mono text-sm font-semibold text-brand-foreground hover:bg-brand/90"
      >
        <Plus className="size-4" />
        {label ?? "New discussion"}
      </Button>
    )
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto p-3 pt-6 sm:p-4 sm:pt-16">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setOpen(false)} aria-hidden="true" />
      <form
        ref={formRef}
        action={action}
        className={`relative z-10 w-full rounded-2xl border border-line bg-surface-raised p-4 shadow-2xl sm:p-6 ${isArticle ? "max-w-4xl" : "max-w-lg"}`}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink-emphasis">
            {isArticle ? "Publish an article" : "Start a discussion"}
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-ink-muted transition-colors hover:text-ink-emphasis"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className="mb-2 block font-mono text-xs uppercase tracking-wider text-ink-secondary">Category</label>
            <div className="flex flex-wrap gap-2">
              {options.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setCategory(c.slug)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                    category === c.slug
                      ? "border-brand/40 bg-brand/10 text-brand"
                      : "border-border bg-surface text-ink-secondary hover:text-ink-emphasis"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <input
            name="title"
            type="text"
            required
            placeholder={isArticle ? "Article title" : "Discussion title"}
            className={inputClass}
            maxLength={140}
          />

          {isArticle && (
            <input name="coverImage" type="url" placeholder="Cover image URL (optional)" className={inputClass} />
          )}

          <RichEditor
            value={bodyValue}
            onChange={setBodyValue}
            placeholder={
              isArticle
                ? "Write your article. Supports bold, italic, code, quotes, lists, images…"
                : "Share your question, tactic, or insight…"
            }
            minRows={isArticle ? 10 : 5}
            maxLength={isArticle ? 20000 : 5000}
          />

          {error && (
            <p role="alert" className="font-mono text-sm text-brand">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="h-11 w-full border-border font-mono text-sm text-ink-primary sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={pending}
              className="h-11 w-full gap-2 bg-brand px-6 font-mono text-sm font-semibold text-brand-foreground hover:bg-brand/90 sm:w-auto"
            >
              {pending ? <Loader2 className="size-4 animate-spin" /> : null}
              {pending ? "Posting…" : isArticle ? "Publish article" : "Post discussion"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
