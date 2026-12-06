import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Loader2, MessageSquare, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useAuthStore } from '@/stores/authStore'
import { useAccidentComments } from '@/queries/comments/useAccidentComments'
import { useCreateComment } from '@/queries/comments/useCreateComment'
import { getErrorMessage } from '@/api/error'
import { formatTime } from '@/features/map/format'
import type { Accident } from '@/types'

const MAX_COMMENT_LENGTH = 2000

const CreateCommentError = {
  statusMessages: {
    403: 'You are not allowed to comment on this incident.',
    404: 'This incident no longer exists.',
    409: 'Comments are closed for this incident.',
    422: `Comments must be between 1 and ${MAX_COMMENT_LENGTH} characters.`,
    429: 'You are commenting too fast. Please wait a moment.',
  },
  defaultMessage: 'Failed to post your comment. Please try again.',
}

// Mirrors the backend rule in comments/service.py: no new comments on closed or expired incidents.
const areCommentsClosed = (incident: Accident) =>
  incident.status === 'resolved' ||
  incident.status === 'rejected' ||
  (incident.ends_at !== null && new Date(incident.ends_at) < new Date())

interface CommentSectionProps {
  incident: Accident
  /** Called when the section's height changes, so the surrounding popup can re-layout. */
  onLayoutChange?: () => void
}

export default function CommentSection({ incident, onLayoutChange }: CommentSectionProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const currentUserId = useAuthStore((state) => state.user?.id)

  const [draft, setDraft] = useState('')

  const {
    data,
    isPending,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useAccidentComments(incident.id)
  const createMutation = useCreateComment(incident.id)

  const comments = data?.pages.flat() ?? []
  const commentsClosed = areCommentsClosed(incident)
  const trimmedDraft = draft.trim()
  const canSubmit = trimmedDraft.length > 0 && draft.length <= MAX_COMMENT_LENGTH && !createMutation.isPending

  useEffect(() => {
    onLayoutChange?.()
  }, [comments.length, isPending, isError, createMutation.isError, onLayoutChange])

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!canSubmit) return

    createMutation.mutate(trimmedDraft, {
      onSuccess: () => setDraft(''),
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="space-y-2 pt-2 border-t border-slate-100">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
        <MessageSquare className="h-3.5 w-3.5" />
        <span>Comments{comments.length > 0 && ` (${comments.length}${hasNextPage ? '+' : ''})`}</span>
      </div>

      <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
        {isPending && (
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>Loading comments…</span>
          </div>
        )}

        {isError && (
          <div className="flex items-center gap-1.5 text-[11px] text-red-600">
            <AlertCircle className="h-3 w-3" />
            <span>Failed to load comments.</span>
          </div>
        )}

        {!isPending && !isError && comments.length === 0 && (
          <p className="text-[11px] text-slate-500">No comments yet.</p>
        )}

        {comments.map((comment) => {
          const isOwn = comment.author_id === currentUserId
          return (
            <div
              key={comment.id}
              className={`rounded-md px-2 py-1.5 ${isOwn ? 'bg-indigo-50' : 'bg-slate-50'}`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className={`text-[11px] font-semibold ${isOwn ? 'text-indigo-700' : 'text-slate-800'}`}>
                  {comment.author_name}
                  {isOwn && ' (you)'}
                </span>
                <span className="shrink-0 text-[10px] text-slate-400">{formatTime(comment.created_at)}</span>
              </div>
              <p className="text-xs text-slate-700 whitespace-pre-wrap wrap-break-word m-0!">{comment.content}</p>
            </div>
          )
        })}

        {hasNextPage && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 w-full text-[11px]"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? 'Loading…' : 'Show more comments'}
          </Button>
        )}
      </div>

      {commentsClosed ? (
        <p className="text-[11px] italic text-slate-500">Comments are closed for this incident.</p>
      ) : !isAuthenticated ? (
        <p className="text-[11px] text-slate-500">
          <Link to="/login" className="font-medium text-indigo-600 hover:underline">Log in</Link> to join the conversation.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-1.5">
          <Textarea
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value)
              if (createMutation.isError) createMutation.reset()
            }}
            onKeyDown={handleKeyDown}
            placeholder="Add a comment…"
            maxLength={MAX_COMMENT_LENGTH}
            rows={2}
            className="min-h-12 max-h-28 text-xs! resize-none"
            disabled={createMutation.isPending}
            aria-label="New comment"
          />

          {createMutation.isError && (
            <div className="flex items-center gap-1.5 text-[11px] text-red-600">
              <AlertCircle className="h-3 w-3 shrink-0" />
              <span>{getErrorMessage(createMutation.error, CreateCommentError)}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-slate-400">
              {draft.length > MAX_COMMENT_LENGTH - 200
                ? `${draft.length}/${MAX_COMMENT_LENGTH}`
                : 'Ctrl+Enter to post'}
            </span>
            <Button type="submit" size="sm" className="h-7 gap-1 text-xs" disabled={!canSubmit}>
              {createMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
              Post
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
