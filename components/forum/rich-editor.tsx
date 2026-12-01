"use client"

import {
  useRef, useState, useCallback, useEffect, type DragEvent,
  type ClipboardEvent, type ChangeEvent, type KeyboardEvent,
} from "react"
import {
  Bold, Italic, Strikethrough, Code, Quote, List,
  Link2, ImageIcon, Eye, Pencil, ChevronDown, ChevronUp, Upload,
} from "lucide-react"
import { cn } from "@/lib/utils"

// ─── helpers ──────────────────────────────────────────────────────────────────

function wrap(
  el: HTMLTextAreaElement,
  before: string,
  after: string,
  placeholder = "text",
): string {
  const s = el.selectionStart
  const e = el.selectionEnd
  const v = el.value
  const sel = v.slice(s, e) || placeholder
  const next = v.slice(0, s) + before + sel + after + v.slice(e)
  // restore caret
  requestAnimationFrame(() => {
    el.focus()
    el.selectionStart = s + before.length
    el.selectionEnd   = s + before.length + sel.length
  })
  return next
}

function insertAtCaret(el: HTMLTextAreaElement, text: string): string {
  const s = el.selectionStart
  const v = el.value
  const next = v.slice(0, s) + text + v.slice(s)
  requestAnimationFrame(() => {
    el.focus()
    el.selectionStart = el.selectionEnd = s + text.length
  })
  return next
}

// ─── markdown preview (minimal) ───────────────────────────────────────────────

function renderPreview(md: string): string {
  return md
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;")
    // spoiler
    .replace(/\[spoiler\]([\s\S]*?)\[\/spoiler\]/g,
      '<details class="spoiler"><summary>Spoiler</summary><span>$1</span></details>')
    // headings
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm,  "<h2>$1</h2>")
    .replace(/^# (.+)$/gm,   "<h1>$1</h1>")
    // bold / italic / strikethrough
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g,     "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g,         "<em>$1</em>")
    .replace(/_(.+?)_/g,           "<em>$1</em>")
    .replace(/~~(.+?)~~/g,         "<del>$1</del>")
    // inline code
    .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
    // code block
    .replace(/```([\s\S]*?)```/g, '<pre class="code-block"><code>$1</code></pre>')
    // blockquote
    .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
    // unordered list items
    .replace(/^- (.+)$/gm, "<li>$1</li>")
    // image
    // only http(s) and inline image data: no javascript: URLs, and quotes are escaped above
    .replace(/!\[([^\]]*)\]\((https?:\/\/[^)\s]+|data:image\/(?:png|jpeg|gif|webp);base64,[A-Za-z0-9+\/=]+)\)/g, '<img src="$2" alt="$1" class="preview-img" />')
    // link
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    // paragraph breaks
    .replace(/\n{2,}/g, "</p><p>")
    .replace(/\n/g, "<br/>")
}

// ─── types ────────────────────────────────────────────────────────────────────

export interface RichEditorProps {
  name?: string
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  placeholder?: string
  minRows?: number
  maxRows?: number
  maxLength?: number
  disabled?: boolean
  className?: string
  /** Called when an image file is dropped / pasted. Return the markdown to insert. */
  onImageUpload?: (file: File) => Promise<string>
}

// ─── component ────────────────────────────────────────────────────────────────

export function RichEditor({
  name,
  value: controlledValue,
  defaultValue = "",
  onChange,
  placeholder = "Write something…",
  minRows = 6,
  maxRows = 20,
  maxLength = 20000,
  disabled = false,
  className,
  onImageUpload,
}: RichEditorProps) {
  const isControlled = controlledValue !== undefined
  const [internal, setInternal] = useState(defaultValue)
  const value = isControlled ? controlledValue! : internal

  const [mode, setMode] = useState<"write" | "preview">("write")
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkText, setLinkText] = useState("")
  const [linkUrl,  setLinkUrl]  = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [imageOpen, setImageOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  const textRef = useRef<HTMLTextAreaElement>(null)
  const fileRef  = useRef<HTMLInputElement>(null)

  // Auto-resize textarea
  useEffect(() => {
    const el = textRef.current
    if (!el) return
    el.style.height = "auto"
    const lineH = parseFloat(getComputedStyle(el).lineHeight) || 20
    const min = minRows * lineH + 24
    const max = maxRows * lineH + 24
    el.style.height = Math.min(Math.max(el.scrollHeight, min), max) + "px"
  }, [value, minRows, maxRows])

  const setValue = useCallback((next: string) => {
    if (!isControlled) setInternal(next)
    onChange?.(next)
  }, [isControlled, onChange])

  const applyWrap = useCallback((before: string, after: string, ph = "text") => {
    const el = textRef.current
    if (!el) return
    setValue(wrap(el, before, after, ph))
  }, [setValue])

  const applyInsert = useCallback((text: string) => {
    const el = textRef.current
    if (!el) return
    setValue(insertAtCaret(el, text))
  }, [setValue])

  // ── toolbar actions ──
  const tools: Array<{
    icon: typeof Bold
    label: string
    action: () => void
    title?: string
  }> = [
    { icon: Bold,          label: "B",   title: "Bold (Ctrl+B)",          action: () => applyWrap("**", "**", "bold text") },
    { icon: Italic,        label: "I",   title: "Italic (Ctrl+I)",         action: () => applyWrap("_",  "_",  "italic text") },
    { icon: Strikethrough, label: "S",   title: "Strikethrough",           action: () => applyWrap("~~", "~~", "text") },
    { icon: Code,          label: "{}",  title: "Inline code (Ctrl+`)",    action: () => applyWrap("`",  "`",  "code") },
    { icon: Quote,         label: ">",   title: "Blockquote",              action: () => applyWrap("\n> ", "\n", "quote") },
    { icon: List,          label: "li",  title: "List item",               action: () => applyInsert("\n- ") },
  ]

  // ── keyboard shortcuts ──
  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!e.ctrlKey && !e.metaKey) return
    if (e.key === "b") { e.preventDefault(); applyWrap("**", "**", "bold text") }
    if (e.key === "i") { e.preventDefault(); applyWrap("_",  "_",  "italic text") }
    if (e.key === "`") { e.preventDefault(); applyWrap("`",  "`",  "code") }
  }, [applyWrap])

  // ── image upload helper ──
  const processImageFile = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) return
    if (onImageUpload) {
      setUploading(true)
      try {
        const md = await onImageUpload(file)
        applyInsert(md)
      } finally {
        setUploading(false)
      }
    } else {
      // fallback: data URL preview
      const reader = new FileReader()
      reader.onload = (ev) => {
        const src = ev.target?.result as string
        applyInsert(`![image](${src})`)
      }
      reader.readAsDataURL(file)
    }
  }, [onImageUpload, applyInsert])

  // ── paste ──
  const handlePaste = useCallback(async (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = Array.from(e.clipboardData.items)
    const imgItem = items.find((i) => i.type.startsWith("image/"))
    if (imgItem) {
      e.preventDefault()
      const file = imgItem.getAsFile()
      if (file) await processImageFile(file)
    }
  }, [processImageFile])

  // ── drag & drop ──
  const handleDrop = useCallback(async (e: DragEvent<HTMLTextAreaElement>) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) await processImageFile(file)
  }, [processImageFile])

  // ── insert link ──
  const insertLink = () => {
    const md = `[${linkText || "link"}](${linkUrl || "#"})`
    applyInsert(md)
    setLinkOpen(false); setLinkText(""); setLinkUrl("")
  }

  // ── insert image url ──
  const insertImageUrl = () => {
    applyInsert(`![image](${imageUrl})`)
    setImageOpen(false); setImageUrl("")
  }

  const charCount = value.length

  return (
    <div className={cn("flex flex-col rounded-xl border border-border bg-surface overflow-hidden", className)}>

      {/* ── tabs + toolbar ─────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-x-0 gap-y-1 border-b border-border px-2 py-1.5">
        {/* mode tabs */}
        <button
          type="button"
          onClick={() => setMode("write")}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors",
            mode === "write"
              ? "bg-brand/15 text-brand"
              : "text-ink-muted hover:text-ink-primary",
          )}
        >
          <Pencil className="size-3" />
          Write
        </button>
        <button
          type="button"
          onClick={() => setMode("preview")}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors",
            mode === "preview"
              ? "bg-brand/15 text-brand"
              : "text-ink-muted hover:text-ink-primary",
          )}
        >
          <Eye className="size-3" />
          Preview
        </button>

        <div className="mx-2 h-4 w-px bg-border" aria-hidden />

        {/* format tools */}
        {mode === "write" && tools.map((t) => (
          <button
            key={t.label}
            type="button"
            title={t.title}
            onClick={t.action}
            disabled={disabled}
            className="rounded-md p-1.5 text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink-primary disabled:opacity-40"
          >
            <t.icon className="size-4" />
          </button>
        ))}

        {mode === "write" && (
          <>
            {/* link */}
            <button
              type="button"
              title="Insert link"
              onClick={() => { setLinkOpen((v) => !v); setImageOpen(false) }}
              className={cn(
                "rounded-md p-1.5 transition-colors",
                linkOpen ? "bg-brand/15 text-brand" : "text-ink-muted hover:bg-surface-raised hover:text-ink-primary",
              )}
            >
              <Link2 className="size-4" />
            </button>

            {/* image */}
            <button
              type="button"
              title="Insert image"
              onClick={() => { setImageOpen((v) => !v); setLinkOpen(false) }}
              className={cn(
                "rounded-md p-1.5 transition-colors",
                imageOpen ? "bg-brand/15 text-brand" : "text-ink-muted hover:bg-surface-raised hover:text-ink-primary",
              )}
            >
              <ImageIcon className="size-4" />
            </button>

            {/* upload button */}
            <button
              type="button"
              title="Upload image file"
              onClick={() => fileRef.current?.click()}
              disabled={uploading || disabled}
              className="rounded-md p-1.5 text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink-primary disabled:opacity-40"
            >
              <Upload className="size-4" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e: ChangeEvent<HTMLInputElement>) => {
                const file = e.target.files?.[0]
                if (file) await processImageFile(file)
                e.target.value = ""
              }}
            />

            {/* spoiler */}
            <button
              type="button"
              title="Spoiler"
              onClick={() => applyWrap("[spoiler]", "[/spoiler]", "hidden text")}
              className="rounded-md px-2 py-1 font-mono text-[10px] font-semibold text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink-primary"
            >
              SPOILER
            </button>
          </>
        )}

        {/* char count */}
        <span className="ml-auto font-mono text-[10px] text-ink-muted tabular-nums">
          {charCount.toLocaleString()}/{maxLength.toLocaleString()}
        </span>
      </div>

      {/* ── inline popover: link ──────────────────────────────────────────── */}
      {linkOpen && (
        <div className="flex items-center gap-2 border-b border-border bg-surface-raised px-3 py-2">
          <input
            type="text"
            placeholder="Link text"
            value={linkText}
            onChange={(e) => setLinkText(e.target.value)}
            className="h-7 flex-1 rounded-md border border-border bg-surface px-2 font-mono text-xs text-ink-primary outline-none focus:border-brand"
          />
          <input
            type="url"
            placeholder="https://…"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && insertLink()}
            className="h-7 flex-[2] rounded-md border border-border bg-surface px-2 font-mono text-xs text-ink-primary outline-none focus:border-brand"
          />
          <button
            type="button"
            onClick={insertLink}
            className="h-7 rounded-md bg-brand px-3 font-mono text-xs font-semibold text-background hover:bg-brand/90"
          >
            Insert
          </button>
        </div>
      )}

      {/* ── inline popover: image url ─────────────────────────────────────── */}
      {imageOpen && (
        <div className="flex items-center gap-2 border-b border-border bg-surface-raised px-3 py-2">
          <input
            type="url"
            placeholder="Image URL (https://…)"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && insertImageUrl()}
            className="h-7 flex-1 rounded-md border border-border bg-surface px-2 font-mono text-xs text-ink-primary outline-none focus:border-brand"
          />
          <button
            type="button"
            onClick={insertImageUrl}
            className="h-7 rounded-md bg-brand px-3 font-mono text-xs font-semibold text-background hover:bg-brand/90"
          >
            Insert
          </button>
        </div>
      )}

      {/* ── editor / preview ─────────────────────────────────────────────── */}
      {mode === "write" ? (
        <textarea
          ref={textRef}
          name={name}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          placeholder={dragOver ? "Drop image here…" : uploading ? "Uploading…" : placeholder}
          disabled={disabled || uploading}
          maxLength={maxLength}
          className={cn(
            "w-full resize-none bg-transparent px-4 py-3 font-mono text-sm leading-relaxed text-ink-primary outline-none placeholder:text-ink-muted transition-colors",
            dragOver && "bg-brand/5",
            (disabled || uploading) && "opacity-50 cursor-not-allowed",
          )}
          style={{ minHeight: `${minRows * 1.6 + 1.5}rem` }}
        />
      ) : (
        <div
          className={cn(
            "preview-output min-h-[8rem] px-4 py-3 font-mono text-sm leading-relaxed text-ink-primary",
            !value && "text-ink-muted",
          )}
          dangerouslySetInnerHTML={{
            __html: value
              ? `<p>${renderPreview(value)}</p>`
              : "<em>Nothing to preview yet.</em>",
          }}
        />
      )}

      {/* hidden input so forms pick up the raw markdown */}
      {name && mode === "preview" && (
        <input type="hidden" name={name} value={value} />
      )}
    </div>
  )
}
