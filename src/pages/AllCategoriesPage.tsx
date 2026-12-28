import { PageHeader } from '@/components/layout/PageHeader'
import { categoryIcon } from '@/lib/categoryIcons'
import { cn } from '@/lib/cn'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  fetchCategories,
  selectCategories,
  selectCategoriesError,
  selectCategoriesStatus,
} from '@/store/catalogueSlice'
import { ArrowRight, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

/**
 * Screen 3 — All Categories & Subcategories. Shares the same category tree and
 * icon styling as the homepage category tiles.
 */
export function AllCategoriesPage() {
  const dispatch = useAppDispatch()
  const categories = useAppSelector(selectCategories)
  const status = useAppSelector(selectCategoriesStatus)
  const error = useAppSelector(selectCategoriesError)
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(fetchCategories())
    }
  }, [dispatch, status])

  const subcategoryCount = useMemo(
    () => categories.reduce((total, category) => total + category.children.length, 0),
    [categories],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return categories
    return categories.flatMap((category) => {
      if (category.name.toLowerCase().includes(q)) return [category]
      const matchingChildren = category.children.filter((child) =>
        child.name.toLowerCase().includes(q),
      )
      return matchingChildren.length > 0 ? [{ ...category, children: matchingChildren }] : []
    })
  }, [categories, query])

  const isLoading = status === 'loading' && categories.length === 0

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="All categories"
        subtitle={
          isLoading
            ? 'Loading categories...'
            : `${categories.length} categories · ${subcategoryCount} subcategories`
        }
        crumbs={[{ label: 'All categories' }]}
      />

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {error}{' '}
          <button
            type="button"
            onClick={() => void dispatch(fetchCategories())}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </p>
      )}

      {categories.length > 0 && (
        <div className="relative mb-5 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter categories or subcategories..."
            aria-label="Filter categories or subcategories"
            className="focus:border-accent-500 h-10 w-full rounded-full border border-slate-300 bg-white pr-4 pl-9 text-[13px] outline-none"
          />
        </div>
      )}

      {isLoading ? (
        <div aria-busy="true" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 animate-pulse rounded-xl bg-slate-100" />
                <div className="space-y-2">
                  <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {Array.from({ length: 4 }, (_, chip) => (
                  <div key={chip} className="h-7 w-24 animate-pulse rounded-full bg-slate-100" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-[13px] text-slate-500">
          {query.trim()
            ? `No categories matched "${query.trim()}".`
            : 'No categories are available right now.'}
        </p>
      ) : (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {filtered.map((category) => {
            const { Icon, chipClass } = categoryIcon(category.slug)

            return (
              <section
                key={category.id}
                className="hover:border-accent-400 mb-4 break-inside-avoid rounded-xl border border-slate-200 bg-white p-5 transition hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      'grid h-11 w-11 shrink-0 place-items-center rounded-xl',
                      chipClass,
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-[15px] font-extrabold text-slate-900">
                      <Link to={`/category/${category.slug}`} className="hover:text-accent-600">
                        {category.name}
                      </Link>
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      {category.children.length}{' '}
                      {category.children.length === 1 ? 'subcategory' : 'subcategories'}
                    </p>
                  </div>
                </div>

                {category.children.length > 0 && (
                  <ul className="mt-3.5 flex flex-wrap gap-2">
                    {category.children.map((child) => (
                      <li key={child.id}>
                        <Link
                          to={`/category/${category.slug}?sub=${encodeURIComponent(child.slug)}`}
                          className="bg-tile text-navy-800 hover:bg-tile-hover block rounded-full px-3 py-1.5 text-[12px] font-semibold transition"
                        >
                          {child.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}

                <Link
                  to={`/category/${category.slug}`}
                  className="text-accent-500 hover:text-accent-600 mt-4 flex w-fit items-center gap-1.5 text-[12px] font-bold transition"
                >
                  Explore All {category.name}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
