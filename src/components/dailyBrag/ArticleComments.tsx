import { getApiErrorMessage } from '@/api/client'
import { submitDailyBragComment, type DailyBragComment } from '@/api/dailyBrag'
import { MessageSquare } from 'lucide-react'
import { useState } from 'react'

interface ArticleCommentsProps {
  slug: string
  comments: DailyBragComment[]
  formatDate: (iso?: string) => string
  className?: string
}

/** The API sends each comment field under two names; either may be absent. */
function commentAuthor(comment: DailyBragComment): string {
  return comment.author_name ?? comment.author ?? 'Anonymous'
}

function commentBodyText(comment: DailyBragComment): string {
  return comment.body ?? comment.comment ?? ''
}

/**
 * Approved comments and the moderated submission form. Submissions are stored
 * as `pending` and stay hidden from the public GET until an administrator
 * approves them, so a new comment is acknowledged rather than appended.
 */
export function ArticleComments({ slug, comments, formatDate, className }: ArticleCommentsProps) {
  const [author, setAuthor] = useState('')
  const [body, setBody] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const approved = comments.filter((comment) => (comment.status ?? 'approved') === 'approved')

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!author.trim() || !body.trim() || isSubmitting) return

    setIsSubmitting(true)
    setError(null)
    try {
      const response = await submitDailyBragComment(slug, {
        author: author.trim(),
        body: body.trim(),
      })
      setAuthor('')
      setBody('')
      setNotice(response.message ?? 'Comment submitted and awaiting moderation.')
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not submit your comment. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-sm ${className ?? ''}`}
    >
      <h2 className="text-navy-800 flex items-center gap-2 text-base font-extrabold">
        <MessageSquare className="h-4 w-4" aria-hidden="true" />
        Comments ({approved.length})
      </h2>

      {approved.length === 0 ? (
        <p className="mt-2 text-[13px] text-slate-500">
          No approved comments yet. Share your thoughts below.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {approved.map((comment) => (
            <li key={comment.id} className="rounded-xl bg-slate-50 p-3.5">
              <div className="flex items-center justify-between text-[12px]">
                <strong className="text-slate-900">{commentAuthor(comment)}</strong>
                <span className="text-slate-400">{formatDate(comment.created_at)}</span>
              </div>
              <p className="mt-1 text-[13px] text-slate-700">{commentBodyText(comment)}</p>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={onSubmit} className="mt-5 space-y-3 border-t border-slate-200 pt-5">
        <h3 className="text-[13px] font-bold text-slate-900">Leave a comment</h3>
        <p className="text-[11px] text-slate-500">
          All comments are reviewed by an administrator before being published.
        </p>
        {notice && (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] font-medium text-emerald-700">
            {notice}
          </p>
        )}
        {error && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] font-medium text-rose-700">
            {error}
          </p>
        )}
        <input
          type="text"
          value={author}
          onChange={(event) => setAuthor(event.target.value)}
          placeholder="Your name"
          required
          className="focus:border-accent-500 h-10 w-full rounded-lg border border-slate-300 px-3 text-[13px] outline-none sm:max-w-xs"
        />
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Write your comment..."
          rows={3}
          required
          className="focus:border-accent-500 w-full rounded-lg border border-slate-300 p-3 text-[13px] outline-none"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-navy-700 hover:bg-navy-800 rounded-full px-5 py-2 text-[12px] font-bold text-white transition disabled:opacity-60"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Comment'}
        </button>
      </form>
    </section>
  )
}
