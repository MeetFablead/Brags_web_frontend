import {
  CollectionToolbar,
  type ListingSortOption,
  type PriceRangeOption,
} from '@/components/catalogue/CollectionToolbar'
import { ListingGrid } from '@/components/catalogue/ListingGrid'
import { ScrollableRow } from '@/components/common/ScrollableRow'
import { SeoHead } from '@/components/common/SeoHead'
import { SectionHeading } from '@/components/home/SectionHeading'
import { PageHeader } from '@/components/layout/PageHeader'
import { categoryIcon } from '@/lib/categoryIcons'
import { cn } from '@/lib/cn'
import { filterAndSortListings } from '@/lib/filterListings'
import { hasSeller, videoToListing } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectLocationQuery } from '@/store/locationSlice'
import {
  fetchCategories,
  fetchCategoryDetail,
  fetchCategoryVideos,
  findCategoryBySlug,
  selectCategories,
  selectCategoriesError,
  selectCategoriesStatus,
  selectCategoryDetail,
  selectCategoryDetailError,
  selectCategoryDetailStatus,
  selectCategoryVideos,
  selectCategoryVideosError,
  selectCategoryVideosStatus,
} from '@/store/catalogueSlice'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'

export function CategoryPage() {
  const { slug = '' } = useParams()
  const [searchParams] = useSearchParams()
  const activeSub = searchParams.get('sub')
  const [query, setQuery] = useState('')
  const [priceRange, setPriceRange] = useState<PriceRangeOption>('all')
  const [shnouponOnly, setShnouponOnly] = useState(false)
  const [sort, setSort] = useState<ListingSortOption>('relevance')

  const dispatch = useAppDispatch()
  const categories = useAppSelector(selectCategories)
  const treeStatus = useAppSelector(selectCategoriesStatus)
  const treeError = useAppSelector(selectCategoriesError)
  const detail = useAppSelector(selectCategoryDetail)
  const detailStatus = useAppSelector(selectCategoryDetailStatus)
  const detailError = useAppSelector(selectCategoryDetailError)
  const categoryVideos = useAppSelector(selectCategoryVideos)
  const videosStatus = useAppSelector(selectCategoryVideosStatus)
  const videosError = useAppSelector(selectCategoryVideosError)
  /* The chosen place, sent so the category is filtered server-side. */
  const locationQuery = useAppSelector(selectLocationQuery)
  const locationKey = JSON.stringify(locationQuery)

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

  // The feed identifies subcategories by id, not slug.
  const activeChildId = useMemo(
    () => (activeSub ? current?.children.find((c) => c.slug === activeSub)?.id : undefined),
    [current, activeSub],
  )

  // Listings for this category come from the shared discovery feed.
  useEffect(() => {
    if (categoryId !== null) {
      void dispatch(
        fetchCategoryVideos({
          categoryId,
          childCategoryId: activeChildId,
          location: JSON.parse(locationKey),
        }),
      )
    }
  }, [dispatch, categoryId, activeChildId, locationKey])

  /**
   * The feed is not known to filter by category server-side, so matches are
   * narrowed here as well. A subcategory matches on `child_category_id`; the
   * "All" view matches anything under the parent.
   */
  const listingsIn = useMemo(() => {
    return (childId?: number) =>
      categoryVideos
        // External web cards have no seller behind them, so they are left out
        // of the product lists; they still reach consumers through search.
        .filter(hasSeller)
        .filter((item) =>
          childId !== undefined
            ? item.child_category_id === childId
            : categoryId === null || item.category_id === categoryId,
        )
        .map(videoToListing)
  }, [categoryVideos, categoryId])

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
        <Link
          to="/categories"
          className="text-accent-600 text-[13px] font-semibold hover:underline"
        >
          Browse all categories
        </Link>
      </div>
    )
  }

  if (!current) return null

  const listings = listingsIn(activeChildId)
  const activeChild = current.children.find((child) => child.slug === activeSub)
  const activeLabel = activeChild?.name ?? activeSub
  const listingsLoading = videosStatus === 'loading'
  const { Icon: CategoryIcon, chipClass: categoryChipClass } = categoryIcon(current.slug)

  // The parent view groups by subcategory; a subcategory with nothing
  // published is dropped rather than shown as an empty row.
  const groupedChildren =
    activeSub === null
      ? current.children
          .map((child) => ({ child, childListings: listingsIn(child.id) }))
          .filter((group) => group.childListings.length > 0)
      : []

  const resultsLabel = listingsLoading
    ? 'Loading results...'
    : `${listings.length} ${listings.length === 1 ? 'result' : 'results'}`

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <SeoHead seo={current.seo} />
      <PageHeader
        title={activeLabel ?? current.seo?.h1_title ?? current.name}
        subtitle={resultsLabel}
        crumbs={
          activeLabel
            ? [{ label: current.name, to: `/category/${current.slug}` }, { label: activeLabel }]
            : [{ label: current.name }]
        }
      />

      {(error ?? videosError) && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {error ?? videosError}
          {videosError && categoryId !== null && (
            <>
              {' '}
              <button
                type="button"
                onClick={() =>
                  void dispatch(
                    fetchCategoryVideos({
                      categoryId,
                      childCategoryId: activeChildId,
                      location: locationQuery,
                    }),
                  )
                }
                className="font-semibold underline underline-offset-2"
              >
                Try again
              </button>
            </>
          )}
        </p>
      )}

      {current.description && (
        <p className="mb-4 max-w-2xl text-[13px] text-slate-600">{current.description}</p>
      )}

      <div className="mb-5 flex items-center gap-3">
        <span
          className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', categoryChipClass)}
        >
          <CategoryIcon className="h-5 w-5" aria-hidden="true" />
        </span>

        <ScrollableRow as="ul" className="flex gap-2" label="subcategories">
          <li data-active={!activeSub}>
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
            <li key={child.id} data-active={activeSub === child.slug}>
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
        </ScrollableRow>
      </div>

      <CollectionToolbar
        query={query}
        onQueryChange={setQuery}
        placeholder={`Search in ${activeLabel ?? current.name}...`}
        priceRange={priceRange}
        onPriceRangeChange={setPriceRange}
        shnouponOnly={shnouponOnly}
        onShnouponOnlyChange={setShnouponOnly}
        sort={sort}
        onSortChange={setSort}
      />

      {listingsLoading ? (
        <div aria-busy="true" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 10 }, (_, index) => (
            <div key={index}>
              <div className="aspect-square animate-pulse rounded-xl bg-slate-200" />
              <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="mt-1.5 h-3 w-1/2 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : groupedChildren.length > 0 ? (
        <div className="space-y-10">
          {groupedChildren.map(({ child, childListings }) => {
            const filteredChild = filterAndSortListings(childListings, {
              query,
              priceRange,
              shnouponOnly,
              sort,
            })
            if (filteredChild.length === 0) return null
            return (
              <section key={child.id} aria-labelledby={`cat-child-${child.id}`}>
                <SectionHeading
                  id={`cat-child-${child.id}`}
                  title={child.name}
                  actionLabel="See all"
                  actionTo={`/category/${current.slug}?sub=${encodeURIComponent(child.slug)}`}
                />
                <ListingGrid listings={filteredChild.slice(0, 5)} />
              </section>
            )
          })}
        </div>
      ) : (
        <ListingGrid
          listings={filterAndSortListings(listings, { query, priceRange, shnouponOnly, sort })}
          emptyMessage="Nothing has been published in this category yet."
        />
      )}
    </div>
  )
}
