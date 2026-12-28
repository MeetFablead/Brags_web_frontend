import { PageHeader } from '@/components/layout/PageHeader'
import { dailyBragArticles, type DailyBragComment } from '@/data/dailyBragContent'
import { ArrowLeft, ArrowRight, Calendar, Clock, MessageSquare, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

/**
 * Individual article view (`/daily-brag/:slug`) with SEO title/description
 * updates, 2-column editorial layout, internal links, and moderated comments.
 */
export function DailyBragArticlePage() {
  const { slug = '' } = useParams()
  const article = dailyBragArticles.find((item) => item.slug === slug)
  const related = dailyBragArticles.filter((item) => item.slug !== slug).slice(0, 3)

  const [author, setAuthor] = useState('')
  const [commentBody, setCommentBody] = useState('')
  const [submittedNotice, setSubmittedNotice] = useState(false)
  const [shared, setShared] = useState(false)
  const [localComments, setLocalComments] = useState<DailyBragComment[]>([])

  useEffect(() => {
    if (!article) return
    const prevTitle = document.title
    document.title = article.seo.metaTitle
    const metaDesc = document.querySelector('meta[name="description"]')
    const prevDesc = metaDesc?.getAttribute('content') ?? ''
    if (metaDesc) metaDesc.setAttribute('content', article.seo.metaDescription)
    return () => {
      document.title = prevTitle
      if (metaDesc) metaDesc.setAttribute('content', prevDesc)
    }
  }, [article])

  if (!article) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-10">
        <PageHeader
          title="Article not found"
          crumbs={[{ label: 'The Daily Brag', to: '/daily-brag' }, { label: 'Not found' }]}
        />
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

  const approvedComments = [
    ...article.comments.filter((c) => c.status === 'approved'),
    ...localComments.filter((c) => c.status === 'approved'),
  ]

  const onSubmitComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!author.trim() || !commentBody.trim()) return
    setLocalComments((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        author: author.trim(),
        body: commentBody.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
        status: 'pending',
      },
    ])
    setAuthor('')
    setCommentBody('')
    setSubmittedNotice(true)
  }

  const onShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: article.title, url })
      else await navigator.clipboard.writeText(url)
      setShared(true)
      window.setTimeout(() => setShared(false), 2000)
    } catch {
      // Share sheet dismissed.
    }
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title={article.title}
        crumbs={[{ label: 'The Daily Brag', to: '/daily-brag' }, { label: article.title }]}
      />

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Main Article + Comments */}
        <div className="space-y-6 lg:col-span-8">
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="h-[220px] w-full overflow-hidden bg-slate-900/5 sm:h-[300px]">
              <img
                src={article.featuredImage}
                alt={article.featuredImageAlt}
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center gap-3 text-[12px] text-slate-500">
                  <span className="bg-tile text-navy-800 rounded-full px-3 py-1 font-semibold">
                    {article.category}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {article.publishedAt}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {article.readTime}
                  </span>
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

              <p className="mt-5 text-[16px] leading-relaxed font-semibold text-slate-900">
                {article.excerpt}
              </p>

              <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-slate-700">
                {article.paragraphs.map((text, index) => (
                  <p key={index}>{text}</p>
                ))}
              </div>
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
                      <strong className="text-slate-900">{comment.author}</strong>
                      <span className="text-slate-400">{comment.createdAt}</span>
                    </div>
                    <p className="mt-1 text-[13px] text-slate-700">{comment.body}</p>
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
                  Thank you — your comment has been submitted and is awaiting moderator approval.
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
                className="bg-navy-700 hover:bg-navy-800 rounded-full px-5 py-2 text-[12px] font-bold text-white transition"
              >
                Submit Comment
              </button>
            </form>
          </section>
        </div>

        {/* Sidebar: Internal Links & More from The Daily Brag */}
        <aside className="space-y-5 lg:col-span-4">
          {article.internalLinks.length > 0 && (
            <div className="bg-tile rounded-2xl border border-slate-200 p-5">
              <h2 className="text-navy-800 text-[13px] font-extrabold tracking-wide uppercase">
                Explore on Brags
              </h2>
              <ul className="mt-3 space-y-2">
                {article.internalLinks.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="hover:border-accent-400 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-800 transition"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="text-accent-500 h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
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
                        src={item.featuredImage}
                        alt=""
                        className="h-14 w-16 shrink-0 rounded-lg bg-slate-100 object-cover"
                      />
                      <div className="min-w-0">
                        <p className="group-hover:text-accent-600 line-clamp-2 text-[13px] font-bold text-slate-900">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">{item.publishedAt}</p>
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
