import Link from "next/link"
import { MessageSquare, Pin, CheckCircle2, Eye } from "lucide-react"
import { RoleAvatar, Author } from "@/components/forum/role-badge"
import { categoryLabel, timeAgo, initials } from "@/lib/forum"

export interface DiscussionCardData {
  id: string
  title: string
  content: string
  category: string
  pinned: boolean
  solved: boolean
  views: number
  createdAt: Date | string
  authorName: string | null
  authorImage: string | null
  authorRole: string | null
  authorCreatedAt: Date | string | null
  authorHasSub: boolean
  replies: number
  lastReplyName: string | null
  lastReplyImage: string | null
  lastReplyRole: string | null
  lastReplyAt: Date | string | null
}

export function DiscussionCard({ d }: { d: DiscussionCardData }) {
  return (
    <li>
      <Link
        href={`/community/${d.id}`}
        className="block rounded-2xl border border-line bg-surface-raised p-5 transition-colors hover:border-brand/40"
      >
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
            {categoryLabel(d.category)}
          </span>
          {d.pinned && (
            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-brand">
              <Pin className="h-3 w-3" /> Pinned
            </span>
          )}
          {d.solved && (
            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-emerald-400">
              <CheckCircle2 className="h-3 w-3" /> Solved
            </span>
          )}
        </div>

        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-ink-emphasis text-balance">{d.title}</h2>
          <span className="flex shrink-0 items-center gap-3 font-mono text-xs text-ink-secondary">
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {d.views}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5" />
              {d.replies}
            </span>
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">{d.content}</p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <RoleAvatar name={d.authorName} image={d.authorImage} role={d.authorRole} size="sm" />
            <Author
              name={d.authorName}
              role={d.authorRole}
              createdAt={d.authorCreatedAt}
              hasSubscription={d.authorHasSub}
            />
            <span className="font-mono text-xs text-ink-muted">· {timeAgo(d.createdAt)}</span>
          </div>

          {d.lastReplyName && d.lastReplyAt && (
            <div className="flex items-center gap-2 font-mono text-xs text-ink-muted">
              <span className="grid h-5 w-5 place-items-center overflow-hidden rounded-full bg-surface text-[9px] font-semibold text-ink-secondary ring-1 ring-border">
                {d.lastReplyImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={d.lastReplyImage || "/placeholder.svg"} alt="" className="h-full w-full object-cover" />
                ) : (
                  initials(d.lastReplyName)
                )}
              </span>
              replied {timeAgo(d.lastReplyAt)}
            </div>
          )}
        </div>
      </Link>
    </li>
  )
}
