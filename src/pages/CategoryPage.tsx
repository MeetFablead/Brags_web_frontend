import { ListingGrid } from '@/components/catalogue/ListingGrid'
import { SectionHeading } from '@/components/home/SectionHeading'
import { PageHeader } from '@/components/layout/PageHeader'
import { listingsFor } from '@/data/homeContent'
import { cn } from '@/lib/cn'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  fetchCategories,
  fetchCategoryDetail,
  findCategoryBySlug,
  selectCategories,
  selectCategoriesError,
  selectCategoriesStatus,
  selectCategoryDetail,
  selectCategoryDetailError,
  selectCategoryDetailStatus,
} from '@/store/catalogueSlice'
import { useEffect, useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'

export function CategoryPage() {
  const { slug = '' } = useParams()
  const [searchParams] = useSearchParams()
  const activeSub = searchParams.get('sub')

  const dispatch = useAppDispatch()
  const categories = useAppSelector(selectCategories)
  const treeStatus = useAppSelector(selectCategoriesStatus)
  const treeError = useAppSelector(selectCategoriesError)
  const detail = useAppSelector(selectCategoryDetail)
  const detailStatus = useAppSelector(selectCategoryDetailStatus)
  const detailError = useAppSelector(selectCategoryDetailError)

  // The detail endpoint takes a numeric id, so a slug route is resolved
  // against the cached tree. A numeric route param is used as-is.
  const categoryId = useMemo(() => {
    if (/^\d+$/.test(slug)) return Number(slug)
    return findCategoryBySlug(categories, slug)?.id ?? null
  }, [categories, slug])

  useEffect(() => {
    if (treeStatus === 'idle') {
      dispatch(fetchCategories())
    }
  }, [dispatch, treeStatus])

  useEffect(() => {
    if (categoryId !== null) {
      dispatch(fetchCategoryDetail(categoryId))
    }
  }, [dispatch, categoryId])

  // While moving between categories the store still holds the previous one.
  const current = detail && (detail.slug === slug || String(detail.id) === slug) ? detail : null

  const resolving = categoryId === null && (treeStatus === 'idle' || treeStatus === 'loading')
  const isLoading = resolving || detailStatus === 'loading'
  const unknownSlug = categoryId === null && treeStatus === 'succeeded'
  const error = treeError ?? detailError

  if (isLoading && !current) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-6" aria-busy="true">
        <div className="h-7 w-56 animate-pulse rounded bg-slate-200" />
        <div className="mt-5 flex gap-2">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-7 w-24 animate-pulse rounded-full bg-slate-100" />
          ))}
        </div>
        <p className="mt-6 text-[13px] text-slate-500">Loading category...</p>
      </div>
    )
  }

  if (unknownSlug || (!current && detailStatus === 'failed')) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-10">
        <PageHeader title="Category not found" crumbs={[{ label: 'Categories' }]} />
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
          >
            {error}
          </p>
        )}
        <Link to="/categories" className="text-accent-600 text-[13px] font-semibold hover:underline">
          Browse all categories
        </Link>
      </div>
    )
  }

  if (!current) return null

  const listings = listingsFor(activeSub ? `${current.slug}-${activeSub}` : current.slug, 10)
  const activeChild = current.children.find((child) => child.slug === activeSub)
  const activeLabel = activeChild?.name ?? activeSub

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title={activeLabel ?? current.name}
        subtitle={`${listings.length} results`}
        crumbs={
          activeLabel
            ? [{ label: current.name, to: `/category/${current.slug}` }, { label: activeLabel }]
            : [{ label: current.name }]
        }
      />

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {error}
        </p>
      )}

      {current.description && (
        <p className="mb-4 max-w-2xl text-[13px] text-slate-600">{current.description}</p>
      )}

      <div className="mb-5 flex items-center gap-3">
        <span className="bg-tile grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg">
          {current.icon ? (
            <img src={current.icon} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-navy-800 text-[15px] font-extrabold">
              {current.name.charAt(0)}
            </span>
          )}
        </span>

        <ul className="no-scrollbar flex min-w-0 gap-2 overflow-x-auto">
          <li>
            <Link
              to={`/category/${current.slug}`}
              className={cn(
                'block rounded-full px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap transition',
                !activeSub ? 'bg-navy-700 text-white' : 'bg-tile text-navy-800 hover:bg-tile-hover',
              )}
            >
              All
            </Link>
          </li>
          {current.children.map((child) => (
            <li key={child.id}>
              <Link
                to={`/category/${current.slug}?sub=${encodeURIComponent(child.slug)}`}
                className={cn(
                  'block rounded-full px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap transition',
                  activeSub === child.slug
                    ? 'bg-navy-700 text-white'
                    : 'bg-tile text-navy-800 hover:bg-tile-hover',
                )}
              >
                {child.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {!activeSub && current.children.length > 0 ? (
        <div className="space-y-10">
          {current.children.map((child) => (
            <section key={child.id} aria-labelledby={`cat-child-${child.id}`}>
              <SectionHeading
                id={`cat-child-${child.id}`}
                title={child.name}
                actionLabel="See all"
                actionTo={`/category/${current.slug}?sub=${encodeURIComponent(child.slug)}`}
              />
              <ListingGrid listings={listingsFor(`${current.slug}-${child.slug}`, 5)} />
            </section>
          ))}
        </div>
      ) : (
        <ListingGrid listings={listings} />
      )}
    </div>
  )
}
