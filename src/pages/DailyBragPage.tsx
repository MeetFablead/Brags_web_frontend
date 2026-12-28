import { PageHeader } from '@/components/layout/PageHeader'
import { dailyBragArticles } from '@/data/dailyBragContent'
import { ArrowRight, Calendar, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

/**
 * The Daily Brag (`/daily-brag`) — dedicated blog index with search and
 * category filtering.
 */
export function DailyBragPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest')

  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const article of dailyBragArticles) set.add(article.category)
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = dailyBragArticles.filter((article) => {
      if (category !== 'all' && article.category !== category) return false
      if (!q) return true
      return (
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q)
      )
    })
    return [...list].sort((a, b) =>
      sort === 'newest'
        ? b.publishedAt.localeCompare(a.publishedAt)
        : a.publishedAt.localeCompare(b.publishedAt),
    )
  }, [query, category, sort])

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="The Daily Brag"
        subtitle="News, tips, ideas and inspiration from local businesses and the Brags community."
        crumbs={[{ label: 'The Daily Brag' }]}
      />

      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-center">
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

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter articles by category"
            className="h-9 rounded-full border border-slate-300 bg-white px-3.5 text-[12px] font-medium text-slate-700 outline-none"
          >
            <option value="all">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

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
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-12 text-center text-[13px] text-slate-500">
          No articles matched your search.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <article
              key={article.id}
              className="group hover:border-accent-400 flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <Link to={`/daily-brag/${article.slug}`} className="aspect-[16/10] overflow-hidden bg-slate-100">
                <img
                  src={article.featuredImage}
                  alt={article.featuredImageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </Link>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="bg-tile text-navy-800 rounded-full px-2.5 py-0.5 font-semibold">
                    {article.category}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    {article.publishedAt}
                  </span>
                </div>

                <h2 className="mt-3 text-[16px] leading-snug font-extrabold text-slate-900">
                  <Link to={`/daily-brag/${article.slug}`} className="hover:text-accent-600">
                    {article.title}
                  </Link>
                </h2>

                <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-slate-600">
                  {article.excerpt}
                </p>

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
      )}
    </div>
  )
}
