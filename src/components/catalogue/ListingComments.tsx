import {
  fetchVideoComments,
  postVideoComment,
  type VideoComment,
} from '@/api/catalogue'
import { getApiErrorMessage } from '@/api/client'
import { useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import { Flag, Loader2, MessageSquare } from 'lucide-react'
import { useEffect, useState } from 'react'

interface ListingCommentsProps {
  listingId: string
  onRequireAuth: () => void
  onReport: () => void
}

function commentText(item: { comment?: string; content?: string; body?: string }): string {
  return (item.comment ?? item.content ?? item.body ?? '').trim()
}

function commentAuthor(item: { author_name?: string; user_name?: string }): string {
  return (item.author_name ?? item.user_name ?? 'Customer').trim()
}

function commentDate(item: { created_at?: string; date?: string }): string {
  const raw = item.created_at ?? item.date ?? ''
  return raw ? raw.slice(0, 10) : ''
}

/**
 * Shared listing comments and business replies (`customer/videos/{id}/comments`).
 */
export function ListingComments({ listingId, onRequireAuth, onReport }: ListingCommentsProps) {
  const signedIn = useAppSelector(selectIsAuthenticated)
  const numericId = /^\d+$/.test(listingId) ? Number(listingId) : null

  const [comments, setComments] = useState<VideoComment[]>([])
  const [loadedId, setLoadedId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const loading = numericId !== null && loadedId !== numericId

  useEffect(() => {
    if (numericId === null) return
    const controller = new AbortController()

    fetchVideoComments(numericId, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return
        setError(null)
        setComments(Array.isArray(res.data) ? res.data : [])
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(getApiErrorMessage(err, 'Unable to load comments right now.'))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedId(numericId)
      })

    return () => controller.abort()
  }, [numericId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!signedIn) {
      onRequireAuth()
      return
    }
    const text = draft.trim()
    if (!text || numericId === null || submitting) return

    setSubmitting(true)
    setSubmitError(null)
    try {
      const res = await postVideoComment(numericId, text)
      if (res.status === 'error') {
        setSubmitError(res.message ?? 'Could not post comment.')
        return
      }
      if (res.data) {
        setComments((prev) => [res.data!, ...prev])
      } else {
        const refreshed = await fetchVideoComments(numericId)
        setComments(Array.isArray(refreshed.data) ? refreshed.data : [])
      }
      setDraft('')
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, 'Could not post comment.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-navy-800 flex items-center gap-2 text-[14px] font-extrabold">
          <MessageSquare className="text-accent-500 h-4 w-4" aria-hidden="true" />
          Questions &amp; Comments ({comments.length})
        </h3>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-[12px] font-medium text-red-600">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-3 text-[12px] text-slate-500" aria-busy="true">
          Loading comments...
        </p>
      ) : comments.length === 0 ? (
        <p className="mt-2 text-[12px] text-slate-500">
          No comments or questions yet. Ask the business a question below.
        </p>
      ) : (
        <ul className="mt-3 space-y-3">
          {comments.map((item) => (
            <li key={item.id} className="rounded-lg bg-slate-50 p-3">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <strong className="text-slate-900">{commentAuthor(item)}</strong>
                  {item.is_seller && (
                    <span className="bg-navy-800 rounded-full px-2 py-0.5 text-[9.5px] font-bold text-white">
                      Business
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <span>{commentDate(item)}</span>
                  <button
                    type="button"
                    onClick={onReport}
                    aria-label="Report comment"
                    className="hover:text-red-600"
                  >
                    <Flag className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-slate-700">
                {commentText(item)}
              </p>

              {Array.isArray(item.replies) && item.replies.length > 0 && (
                <ul className="mt-2 space-y-2 border-l-2 border-slate-200 pl-3">
                  {item.replies.map((reply) => (
                    <li key={reply.id} className="text-[12px]">
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <strong className="text-slate-900">{commentAuthor(reply)}</strong>
                        {reply.is_seller && (
                          <span className="bg-navy-800 rounded-full px-2 py-0.5 text-[9.5px] font-bold text-white">
                            Business
                          </span>
                        )}
                        <span className="text-slate-400">{commentDate(reply)}</span>
                      </div>
                      <p className="mt-0.5 text-slate-700">{commentText(reply)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-2 border-t border-slate-100 pt-4">
        {submitError && (
          <p role="alert" className="text-[12px] font-medium text-red-600">
            {submitError}
          </p>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={
              signedIn
                ? 'Ask a question or leave a comment...'
                : 'Sign in to ask a question or leave a comment...'
            }
            aria-label="Write a comment or question"
            className="focus:border-accent-500 h-10 flex-1 rounded-full border border-slate-300 px-4 text-[12.5px] outline-none"
          />
          <button
            type="submit"
            disabled={submitting || (signedIn && !draft.trim())}
            className="bg-navy-700 hover:bg-navy-800 inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-5 text-[12px] font-bold text-white transition disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            {signedIn ? (submitting ? 'Posting...' : 'Post') : 'Sign in to comment'}
          </button>
        </div>
      </form>
    </div>
  )
}
