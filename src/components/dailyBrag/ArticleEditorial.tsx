import type { DailyBragArticleDetail } from '@/api/dailyBrag'
import { parseArticleBlocks } from '@/lib/articleContent'
import { ArrowLeft, Calendar, Clock, Share2, Sparkles } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'

interface ArticleEditorialProps {
  article: DailyBragArticleDetail
  formatDate: (iso?: string) => string
  onShare: () => void
  shared: boolean
  /** The comments card, rendered below the body at the same width. */
  children?: React.ReactNode
}

/**
 * The website reading view for one Daily Brag article: a two-column hero, then
 * a single body card holding the pull quote, prose, numbered tips and the
 * closing callout, with the comments card beneath it.
 *
 * Every string is the article's own. The blocks come from
 * `parseArticleBlocks`, so an article that is plain prose renders as prose and
 * one authored with headings or a numbered list picks up the tip rows — no
 * per-article markup lives here.
 */
export function ArticleEditorial({
  article,
  formatDate,
  onShare,
  shared,
  children,
}: ArticleEditorialProps) {
  const blocks = useMemo(() => parseArticleBlocks(article), [article])

  // Numbered independently of the block list: only tips carry a chip.
  let stepNumber = 0

  return (
    <div className="mx-auto max-w-[1280px] px-6 pt-4 pb-12">
      {/* Hero */}
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div>
          <Link
            to="/daily-brag"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-[12px] font-semibold text-slate-700 shadow-sm transition hover:border-slate-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All Daily Brag articles
          </Link>

          <h1 className="text-navy-900 mt-6 font-serif text-[40px] leading-[1.12] font-normal tracking-tight">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="mt-4 max-w-[46ch] text-[13px] leading-relaxed text-slate-500">
              {article.excerpt}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-5">
            {article.published_at && (
              <span className="flex items-center gap-1.5 text-[12px] text-slate-500">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {formatDate(article.published_at)}
              </span>
            )}
            {article.read_time && (
              <span className="flex items-center gap-1.5 text-[12px] text-slate-500">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {article.read_time}
              </span>
            )}
            {article.category?.name && (
              <span className="bg-tile text-navy-800 rounded-full px-3 py-1 text-[12px] font-semibold">
                {article.category.name}
              </span>
            )}

            <button
              type="button"
              onClick={onShare}
              className="ml-auto inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-[12px] font-semibold text-slate-700 shadow-sm transition hover:border-slate-300"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              {shared ? 'Link copied' : 'Share'}
            </button>
          </div>
        </div>

        {article.featured_image && (
          <figure className="rounded-[20px] bg-white p-2.5 shadow-[0_18px_40px_-18px_rgba(15,35,56,0.35)]">
            <img
              src={article.featured_image}
              alt={article.featured_image_alt ?? ''}
              className="h-[260px] w-full rounded-[14px] object-cover"
            />
          </figure>
        )}
      </div>

      {/* Body */}
      <div className="mt-10 max-w-[840px]">
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* The gradient rule across the top of the reading card. */}
          <div className="from-navy-700 via-accent-400 h-1.5 w-full bg-gradient-to-r to-amber-300" />

          <div className="space-y-4 p-7">
            {article.excerpt && (
              <blockquote className="border-accent-400 bg-accent-soft/60 rounded-r-xl border-l-4 px-5 py-4">
                <p className="text-navy-900 font-serif text-[15px] leading-relaxed italic">
                  {article.excerpt}
                </p>
              </blockquote>
            )}

            {blocks.map((block, index) => {
              switch (block.kind) {
                case 'quote':
                  return (
                    <blockquote
                      key={index}
                      className="border-accent-400 bg-accent-soft/60 rounded-r-xl border-l-4 px-5 py-4"
                    >
                      <p className="text-navy-900 font-serif text-[15px] leading-relaxed italic">
                        {block.text}
                      </p>
                    </blockquote>
                  )

                case 'heading':
                  return (
                    <h2 key={index} className="text-navy-800 pt-2 text-[15px] font-extrabold">
                      {block.text}
                    </h2>
                  )

                case 'paragraph':
                  return (
                    <p key={index} className="text-[13px] leading-relaxed text-slate-600">
                      {block.text}
                    </p>
                  )

                case 'step': {
                  stepNumber += 1
                  return (
                    <div
                      key={index}
                      className="flex items-stretch gap-4 overflow-hidden rounded-xl bg-slate-50/80 ring-1 ring-slate-100"
                    >
                      <span className="from-navy-700 to-accent-400 grid w-12 shrink-0 place-items-center bg-gradient-to-b text-[13px] font-bold text-white">
                        {String(stepNumber).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 py-3.5 pr-4">
                        {block.title && (
                          <h3 className="text-navy-900 text-[13px] font-bold">{block.title}</h3>
                        )}
                        {block.text && (
                          <p className="mt-1 text-[12px] leading-relaxed text-slate-600">
                            {block.text}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                }

                case 'conclusion':
                  return (
                    <div
                      key={index}
                      className="flex gap-3 rounded-xl bg-amber-50/70 px-4 py-3.5 ring-1 ring-amber-100"
                    >
                      <Sparkles
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <h3 className="text-navy-900 text-[13px] font-bold">{block.title}</h3>
                        {block.text && (
                          <p className="mt-1 text-[12px] leading-relaxed text-slate-600">
                            {block.text}
                          </p>
                        )}
                      </div>
                    </div>
                  )

                default:
                  return null
              }
            })}
          </div>
        </article>

        {children}
      </div>
    </div>
  )
}
