import { getApiErrorMessage } from '@/api/client'
import {
  fetchDailyBragArticles,
  type DailyBragArticleSummary,
  type DailyBragCategory,
} from '@/api/dailyBrag'
import { PageHeader } from '@/components/layout/PageHeader'
import { cn } from '@/lib/cn'
import axios from 'axios'
import { ArrowRight, Calendar, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

const PER_PAGE = 12
const SEARCH_DEBOUNCE_MS = 350

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function formatPublished(iso?: string): string {
  if (!iso) return ''
  const parsed = Date.parse(iso)
  return Number.isNaN(parsed) ? iso : dateFormat.format(parsed)
}

/**
 * The Daily Brag (`/daily-brag`) — blog index backed by
 * `GET cms/daily-brag`, with server-side search, category filtering,
 * sorting and paging.
 */
export function DailyBragPage() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest')
  const [page, setPage] = useState(1)

  const [articles, setArticles] = useState<DailyBragArticleSummary[]>([])
  /**
   * Kept outside the response state so the filter pills do not disappear while
   * a narrowed search is in flight or returns nothing.
   */
  const [categories, setCategories] = useState<DailyBragCategory[]>([])
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [query])

  /* Any change to the filters restarts paging from the first page. */
  useEffect(() => {
    setPage(1)
  }, [debouncedQuery, category, sort])

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)

    fetchDailyBragArticles(
      {
        ...(debouncedQuery ? { q: debouncedQuery } : {}),
        ...(category !== 'all' ? { category } : {}),
        sort,
        page,
        per_page: PER_PAGE,
      },
      controller.signal,
    )
      .then((response) => {
        const data = response.data
        setArticles(data?.items ?? [])
        setPages(data?.pages ?? 1)
        setTotal(data?.total ?? 0)
        if (data?.categories?.length) setCategories(data.categories)
        setError(null)
      })
      .catch((err: unknown) => {
        if (axios.isCancel(err) || controller.signal.aborted) return
        setArticles([])
        setPages(1)
        setTotal(0)
        setError(getApiErrorMessage(err, 'Could not load The Daily Brag right now.'))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [debouncedQuery, category, sort, page])

  const pageNumbers = useMemo(
    () => Array.from({ length: pages }, (_, index) => index + 1),
    [pages],
  )

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="The Daily Brag"
        subtitle="News, tips, ideas and inspiration from local businesses and the Brags community."
        crumbs={[{ label: 'The Daily Brag' }]}
      />

      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles..."
            aria-label="Search The Daily Brag articles"
            className="focus:border-accent-500 h-9 w-full rounded-full border border-slate-300 bg-white pr-4 pl-9 text-[13px] outline-none"
          />
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as 'newest' | 'oldest')}
          aria-label="Sort articles"
          className="h-9 rounded-full border border-slate-300 bg-white px-3.5 text-[12px] font-medium text-slate-700 outline-none"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {categories.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filter articles by category">
          <button
            type="button"
            onClick={() => setCategory('all')}
            aria-pressed={category === 'all'}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition',
              category === 'all'
                ? 'bg-navy-700 border-navy-700 text-white'
                : 'hover:border-accent-400 border-slate-300 bg-white text-slate-700',
            )}
          >
            All categories
          </button>
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategory(item.slug)}
              aria-pressed={category === item.slug}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition',
                category === item.slug
                  ? 'bg-navy-700 border-navy-700 text-white'
                  : 'hover:border-accent-400 border-slate-300 bg-white text-slate-700',
              )}
            >
              {item.name}
            </button>
          ))}
        </div>
      )}

      {error && (
        <p className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] text-rose-700">
          {error}
        </p>
      )}

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="aspect-[16/10] animate-pulse bg-slate-200" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : articles.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-12 text-center text-[13px] text-slate-500">
          {error ? 'No articles could be loaded.' : 'No articles matched your search.'}
        </p>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <article
                key={article.id}
                className="group hover:border-accent-400 flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {article.featured_image && (
                  <Link
                    to={`/daily-brag/${article.slug}`}
                    className="aspect-[16/10] overflow-hidden bg-slate-100"
                  >
                    <img
                      src={article.featured_image}
                      alt={article.featured_image_alt ?? ''}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </Link>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    {article.category?.name ? (
                      <span className="bg-tile text-navy-800 rounded-full px-2.5 py-0.5 font-semibold">
                        {article.category.name}
                      </span>
                    ) : (
                      <span />
                    )}
                    {article.published_at && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        {formatPublished(article.published_at)}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 text-[16px] leading-snug font-extrabold text-slate-900">
                    <Link to={`/daily-brag/${article.slug}`} className="hover:text-accent-600">
                      {article.title}
                    </Link>
                  </h2>

                  {article.excerpt && (
                    <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-slate-600">
                      {article.excerpt}
                    </p>
                  )}

                  <Link
                    to={`/daily-brag/${article.slug}`}
                    className="text-accent-500 hover:text-accent-600 mt-auto flex w-fit items-center gap-1.5 pt-4 text-[12px] font-bold"
                  >
                    Read article
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {pages > 1 && (
            <nav
              aria-label="Article pages"
              className="mt-8 flex flex-wrap items-center justify-center gap-2"
            >
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-slate-700 transition disabled:opacity-40"
              >
                Previous
              </button>
              {pageNumbers.map((number) => (
                <button
                  key={number}
                  type="button"
                  onClick={() => setPage(number)}
                  aria-current={number === page ? 'page' : undefined}
                  className={cn(
                    'h-8 min-w-8 rounded-full border px-2 text-[12px] font-semibold transition',
                    number === page
                      ? 'bg-navy-700 border-navy-700 text-white'
                      : 'hover:border-accent-400 border-slate-300 bg-white text-slate-700',
                  )}
                >
                  {number}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(pages, current + 1))}
                disabled={page >= pages}
                className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-slate-700 transition disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          )}

          <p className="mt-4 text-center text-[12px] text-slate-500">
            {total} {total === 1 ? 'article' : 'articles'}
          </p>
        </>
      )}
    </div>
  )
}
