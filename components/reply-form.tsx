"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createMessage } from "@/app/community/actions"
import { RichEditor } from "@/components/forum/rich-editor"

export function ReplyForm({
  discussionId,
  parentId,
  compact = false,
  placeholder = "Share your thoughts…",
  onDone,
}: {
  discussionId: string
  parentId?: string
  compact?: boolean
  placeholder?: string
  onDone?: () => void
}) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [editorValue, setEditorValue] = useState("")

  async function action(formData: FormData) {
    formData.set("content", editorValue)
    setError(null)
    setPending(true)
    const res = await createMessage(formData)
    setPending(false)
    if (res?.error) {
      setError(res.error)
      return
    }
    formRef.current?.reset()
    setEditorValue("")
    onDone?.()
    router.refresh()
  }

  return (
    <form
      ref={formRef}
      action={action}
      className={
        compact
          ? "rounded-xl border border-border bg-surface p-4"
          : "rounded-2xl border border-border bg-surface-raised p-6"
      }
    >
      <input type="hidden" name="discussionId" value={discussionId} />
      {parentId && <input type="hidden" name="parentId" value={parentId} />}

      {!compact && (
        <p className="mb-3 font-mono text-xs uppercase tracking-wider text-ink-secondary">
          Add a reply
        </p>
      )}

      <RichEditor
        value={editorValue}
        onChange={setEditorValue}
        placeholder={placeholder}
        minRows={compact ? 3 : 5}
        maxLength={5000}
        className="mb-3"
      />
      {error && (
        <p role="alert" className="mt-3 font-mono text-sm text-brand">
          {error}
        </p>
      )}
      <div className="mt-3 flex items-center gap-2">
        <Button
          type="submit"
          disabled={pending}
          className="h-10 gap-2 bg-brand px-5 font-mono text-sm font-semibold text-brand-foreground hover:bg-brand/90"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          {pending ? "Posting…" : "Post reply"}
        </Button>
        {compact && onDone && (
          <Button
            type="button"
            variant="ghost"
            onClick={onDone}
            className="h-10 font-mono text-sm text-ink-secondary hover:text-ink-emphasis"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
