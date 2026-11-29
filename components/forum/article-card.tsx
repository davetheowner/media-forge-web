import Link from "next/link"
import { Clock } from "lucide-react"
import { RoleAvatar, Author } from "@/components/forum/role-badge"
import { timeAgo } from "@/lib/forum"
import type { ArticleCardData } from "@/lib/forum-queries"
import { BrandMark } from "@/components/brand-logo" // 1. Импортируем логотип

export function ArticleCard({ a }: { a: ArticleCardData }) {
  return (
    <Link
      href={`/community/${a.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface-raised transition-colors hover:border-brand/40"
    >
      <div className="aspect-[16/9] w-full overflow-hidden bg-surface">
        {a.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={a.coverImage || "/placeholder.svg"}
            alt=""
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full w-full place-items-center bg-gradient-to-br from-surface to-surface-raised">
            {/* 2. Заменили текст MF на твой логотип */}
            <BrandMark size={64} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-semibold leading-snug text-ink-emphasis text-pretty group-hover:text-brand">
          {a.title}
        </h3>
        {a.excerpt && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-secondary">{a.excerpt}</p>}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
          <div className="flex items-center gap-2">
            <RoleAvatar name={a.authorName} image={a.authorImage} role={a.authorRole} size="sm" />
            <Author name={a.authorName} role={a.authorRole} />
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted">
            <Clock className="h-3 w-3" />
            {a.readingMinutes ? `${a.readingMinutes} min` : timeAgo(a.createdAt)}
          </span>
        </div>
      </div>
    </Link>
  )
}