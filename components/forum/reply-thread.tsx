"use client"

import { useState, useTransition } from "react"
import { Reply, Trash2, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { RoleAvatar, Author } from "@/components/forum/role-badge"
import { ReactionsBar, type ReactionState } from "@/components/forum/reactions-bar"
import { ReplyForm } from "@/components/reply-form"
import { deleteMessage } from "@/app/community/actions"
import { timeAgo, REACTION_EMOJIS } from "@/lib/forum"

export interface ReplyNode {
  id: string
  content: string
  createdAt: Date | string
  authorId: string
  authorName: string | null
  authorImage: string | null
  authorRole: string | null
  authorCreatedAt: Date | string | null
  authorHasSub: boolean
  reactions: ReactionState[]
  children: ReplyNode[]
}

function ReplyItem({
  node,
  discussionId,
  currentUserId,
  canManage,
  nested = false,
}: {
  node: ReplyNode
  discussionId: string
  currentUserId: string
  canManage: boolean
  nested?: boolean
}) {
  const router = useRouter()
  const [replying, setReplying] = useState(false)
  const [pending, startTransition] = useTransition()
  const canDelete = canManage || node.authorId === currentUserId

  function remove() {
    if (!confirm("Delete this reply?")) return
    startTransition(async () => {
      await deleteMessage(node.id)
      router.refresh()
    })
  }

  return (
    <li className={nested ? "ml-6 border-l border-line pl-4" : ""}>
      <div className="flex gap-3 rounded-2xl border border-line bg-surface p-5">
        <RoleAvatar name={node.authorName} image={node.authorImage} role={node.authorRole} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Author
              name={node.authorName}
              role={node.authorRole}
              createdAt={node.authorCreatedAt}
              hasSubscription={node.authorHasSub}
            />
            <span className="font-mono text-xs text-ink-muted">· {timeAgo(node.createdAt)}</span>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink-primary">{node.content}</p>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <ReactionsBar
              targetType="message"
              targetId={node.id}
              emojis={REACTION_EMOJIS}
              initial={node.reactions}
            />
            {!nested && (
              <button
                type="button"
                onClick={() => setReplying((v) => !v)}
                className="inline-flex items-center gap-1 font-mono text-xs text-ink-secondary transition-colors hover:text-ink-emphasis"
              >
                <Reply className="h-3.5 w-3.5" /> Reply
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={remove}
                disabled={pending}
                className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted transition-colors hover:text-brand"
              >
                {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                Delete
              </button>
            )}
          </div>

          {replying && (
            <div className="mt-3">
              <ReplyForm
                discussionId={discussionId}
                parentId={node.id}
                compact
                placeholder={`Reply to ${node.authorName ?? "member"}…`}
                onDone={() => setReplying(false)}
              />
            </div>
          )}
        </div>
      </div>

      {node.children.length > 0 && (
        <ul className="mt-3 flex flex-col gap-3">
          {node.children.map((child) => (
            <ReplyItem
              key={child.id}
              node={child}
              discussionId={discussionId}
              currentUserId={currentUserId}
              canManage={canManage}
              nested
            />
          ))}
        </ul>
      )}
    </li>
  )
}

export function ReplyThread({
  nodes,
  discussionId,
  currentUserId,
  canManage,
}: {
  nodes: ReplyNode[]
  discussionId: string
  currentUserId: string
  canManage: boolean
}) {
  if (nodes.length === 0) {
    return <p className="font-mono text-sm text-ink-muted">No replies yet. Start the conversation below.</p>
  }
  return (
    <ul className="flex flex-col gap-3">
      {nodes.map((n) => (
        <ReplyItem
          key={n.id}
          node={n}
          discussionId={discussionId}
          currentUserId={currentUserId}
          canManage={canManage}
        />
      ))}
    </ul>
  )
}
