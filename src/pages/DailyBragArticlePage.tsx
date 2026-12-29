import { getApiErrorMessage } from '@/api/client'
import {
  fetchDailyBragArticle,
  submitDailyBragComment,
  type DailyBragArticleDetail,
  type DailyBragComment,
} from '@/api/dailyBrag'
import { SeoHead } from '@/components/common/SeoHead'
import { PageHeader } from '@/components/layout/PageHeader'
import axios from 'axios'
import { ArrowLeft, ArrowRight, Calendar, Clock, MessageSquare, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function formatDate(iso?: string): string {
  if (!iso) return ''
  const parsed = Date.parse(iso)
  return Number.isNaN(parsed) ? iso : dateFormat.format(parsed)
}

/** The API sends each comment field under two names; either may be absent. */
function commentAuthor(comment: DailyBragComment): string {
  return comment.author_name ?? comment.author ?? 'Anonymous'
}

function commentBodyText(comment: DailyBragComment): string {
  return comment.body ?? comment.comment ?? ''
}

/**
 * Individual article view (`/daily-brag/:slug`), backed by
 * `GET cms/daily-brag/{slug}`: SEO tags, a 2-column editorial layout,
 * internal links, related posts, and moderated comments.
 */
export function DailyBragArticlePage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()

  const [article, setArticle] = useState<DailyBragArticleDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [author, setAuthor] = useState('')
  const [commentBody, setCommentBody] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null)
  const [commentError, setCommentError] = useState<string | null>(null)
  const [shared, setShared] = useState(false)

  useEffect(() => {
    if (!slug) return
    const controller = new AbortController()
    setIsLoading(true)
    setArticle(null)
    setSubmittedNotice(null)
    setCommentError(null)

    fetchDailyBragArticle(slug, controller.signal)
      .then((response) => {
        const data = response.data
        /*
         * A migrated WordPress slug resolves with `redirect_to` in place of the
         * article, so the canonical URL replaces this entry in history.
         */
        if (data?.redirect_to) {
          navigate(data.redirect_to, { replace: true })
          return
        }
        setArticle(data ?? null)
        setLoadError(null)
      })
      .catch((err: unknown) => {
        if (axios.isCancel(err) || controller.signal.aborted) return
        setLoadError(getApiErrorMessage(err, 'This article could not be loaded.'))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [slug, navigate])

  const onSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!author.trim() || !commentBody.trim() || isSubmitting) return

    setIsSubmitting(true)
    setCommentError(null)
    try {
      const response = await submitDailyBragComment(slug, {
        author: author.trim(),
        body: commentBody.trim(),
      })
      setAuthor('')
      setCommentBody('')
      /*
       * The comment is stored as `pending`, so it is acknowledged rather than
       * appended to the approved list.
       */
      setSubmittedNotice(response.message ?? 'Comment submitted and awaiting moderation.')
    } catch (err) {
      setCommentError(getApiErrorMessage(err, 'Could not submit your comment. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const onShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: article?.title ?? 'The Daily Brag', url })
      else await navigator.clipboard.writeText(url)
      setShared(true)
      window.setTimeout(() => setShared(false), 2000)
    } catch {
      // Share sheet dismissed.
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-6">
        <PageHeader
          title="Loading article..."
          crumbs={[{ label: 'The Daily Brag', to: '/daily-brag' }, { label: 'Article' }]}
        />
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8">
            <div className="h-[220px] w-full animate-pulse rounded-xl bg-slate-200" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
            <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
            <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200" />
            <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      </div>
    )
  }

  if (!article) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-10">
        <PageHeader
          title="Article not found"
          crumbs={[{ label: 'The Daily Brag', to: '/daily-brag' }, { label: 'Not found' }]}
        />
        {loadError && <p className="mb-4 text-[13px] text-slate-600">{loadError}</p>}
        <Link
          to="/daily-brag"
          className="text-accent-600 inline-flex items-center gap-1.5 text-[13px] font-semibold hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to The Daily Brag
        </Link>
      </div>
    )
  }

  const paragraphs = article.paragraphs ?? []
  const internalLinks = article.internal_links ?? []
  const related = article.related ?? []
  /* The public GET only returns approved comments; this guards regardless. */
  const approvedComments = (article.comments ?? []).filter(
    (comment) => (comment.status ?? 'approved') === 'approved',
  )

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <SeoHead
        seo={{
          meta_title: article.seo?.meta_title ?? article.title,
          meta_description: article.seo?.meta_description ?? article.excerpt,
          og_title: article.seo?.meta_title ?? article.title,
          og_description: article.seo?.meta_description ?? article.excerpt,
          og_image: article.seo?.og_image ?? article.featured_image,
          og_image_alt: article.featured_image_alt,
          canonical_url: `${window.location.origin}/daily-brag/${article.slug}`,
        }}
      />
      <PageHeader
        title={article.title}
        crumbs={[{ label: 'The Daily Brag', to: '/daily-brag' }, { label: article.title }]}
      />

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Main Article + Comments */}
        <div className="space-y-6 lg:col-span-8">
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {article.featured_image && (
              <div className="h-[220px] w-full overflow-hidden bg-slate-900/5 sm:h-[300px]">
                <img
                  src={article.featured_image}
                  alt={article.featured_image_alt ?? ''}
                  className="h-full w-full object-cover object-center"
                />
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center gap-3 text-[12px] text-slate-500">
                  {article.category?.name && (
                    <span className="bg-tile text-navy-800 rounded-full px-3 py-1 font-semibold">
                      {article.category.name}
                    </span>
                  )}
                  {article.published_at && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDate(article.published_at)}
                    </span>
                  )}
                  {article.read_time && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {article.read_time}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onShare}
                  className="hover:border-accent-400 inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-[12px] font-semibold text-slate-700 transition"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {shared ? 'Link copied' : 'Share'}
                </button>
              </div>

              {article.excerpt && (
                <p className="mt-5 text-[16px] leading-relaxed font-semibold text-slate-900">
                  {article.excerpt}
                </p>
              )}

              {paragraphs.length > 0 ? (
                <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-slate-700">
                  {paragraphs.map((text, index) => (
                    <p key={index}>{text}</p>
                  ))}
                </div>
              ) : article.content ? (
                /*
                 * `content` is raw HTML authored in the backend CMS, so it is
                 * injected rather than escaped — the same handling as the legal
                 * documents in `LegalPage`. It is NOT sanitised here. The plain
                 * `paragraphs` array above is preferred whenever the API sends
                 * it; this branch is the fallback for richer markup.
                 */
                <div
                  className="daily-brag-body mt-4 space-y-4 text-[15px] leading-relaxed text-slate-700"
                  dangerouslySetInnerHTML={{ __html: article.content }}
                />
              ) : null}
            </div>
          </article>

          {/* Consumer Comments (subject to administrator moderation & approval) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-navy-800 flex items-center gap-2 text-base font-extrabold">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              Comments ({approvedComments.length})
            </h2>

            {approvedComments.length === 0 ? (
              <p className="mt-2 text-[13px] text-slate-500">
                No approved comments yet. Share your thoughts below.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {approvedComments.map((comment) => (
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

            <form
              onSubmit={onSubmitComment}
              className="mt-5 space-y-3 border-t border-slate-200 pt-5"
            >
              <h3 className="text-[13px] font-bold text-slate-900">Leave a comment</h3>
              <p className="text-[11px] text-slate-500">
                All comments are reviewed by an administrator before being published.
              </p>
              {submittedNotice && (
                <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] font-medium text-emerald-700">
                  {submittedNotice}
                </p>
              )}
              {commentError && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] font-medium text-rose-700">
                  {commentError}
                </p>
              )}
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Your name"
                required
                className="focus:border-accent-500 h-10 w-full rounded-lg border border-slate-300 px-3 text-[13px] outline-none sm:max-w-xs"
              />
              <textarea
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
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
        </div>

        {/* Sidebar: Internal Links & More from The Daily Brag */}
        <aside className="space-y-5 lg:col-span-4">
          {internalLinks.length > 0 && (
            <div className="bg-tile rounded-2xl border border-slate-200 p-5">
              <h2 className="text-navy-800 text-[13px] font-extrabold tracking-wide uppercase">
                Explore on Brags
              </h2>
              <ul className="mt-3 space-y-2">
                {internalLinks.map((link, index) => {
                  const to = link.to ?? link.url
                  if (!to) return null
                  return (
                    <li key={link.id ?? `${to}-${index}`}>
                      <Link
                        to={to}
                        className="hover:border-accent-400 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-800 transition"
                      >
                        <span>{link.label ?? link.title ?? to}</span>
                        <ArrowRight className="text-accent-500 h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          {related.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-navy-800 text-[13px] font-extrabold tracking-wide uppercase">
                More from The Daily Brag
              </h2>
              <ul className="mt-3 space-y-3">
                {related.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/daily-brag/${item.slug}`}
                      className="group flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-slate-50"
                    >
                      <img
                        src={item.featured_image}
                        alt=""
                        className="h-14 w-16 shrink-0 rounded-lg bg-slate-100 object-cover"
                      />
                      <div className="min-w-0">
                        <p className="group-hover:text-accent-600 line-clamp-2 text-[13px] font-bold text-slate-900">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {formatDate(item.published_at)}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link
            to="/daily-brag"
            className="text-accent-600 inline-flex items-center gap-1.5 text-[13px] font-bold hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All Daily Brag articles
          </Link>
        </aside>
      </div>
    </div>
  )
}
