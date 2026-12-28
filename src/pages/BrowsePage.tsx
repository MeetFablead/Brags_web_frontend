import type { ApiCategory } from '@/api/catalogue'
import {
  CollectionToolbar,
  type ListingSortOption,
  type PriceRangeOption,
} from '@/components/catalogue/CollectionToolbar'
import { ListingGrid } from '@/components/catalogue/ListingGrid'
import { PageHeader } from '@/components/layout/PageHeader'
import { filterAndSortListings } from '@/lib/filterListings'
import { hasSeller, videoToListing } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectLocationQuery } from '@/store/locationSlice'
import {
  fetchBrowseVideos,
  fetchCategories,
  findCategoryBySlug,
  selectBrowseVideos,
  selectBrowseVideosError,
  selectBrowseVideosStatus,
  selectCategories,
  selectCategoriesError,
  selectCategoriesStatus,
} from '@/store/catalogueSlice'
import {
  loadRecentlyViewed,
  selectRecentlyViewed,
  selectRecentlyViewedError,
  selectRecentlyViewedStatus,
} from '@/store/recentlyViewedSlice'
import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'

const TITLES: Record<string, { title: string; subtitle: string }> = {
  products: { title: 'Products', subtitle: 'Physical products from registered businesses' },
  services: { title: 'Services', subtitle: 'Trades, professional and local services' },
  experiences: { title: 'Experiences', subtitle: 'Days out, classes, events and activities' },
  featured: { title: 'Featured discoveries', subtitle: 'Hand-picked by the Brags team' },
  'recently-viewed': { title: 'Recently viewed', subtitle: 'Everything you have looked at lately' },
}

/** The grid is five-up, so this fills ten rows before paging would be needed. */
const BROWSE_PER_PAGE = 50

/**
 * Route segment → the category tree entry it stands for.
 *
 * The tree is CMS-managed, so neither the slug nor the name is guaranteed.
 * Slugs are tried first because they are stable identifiers; the name pattern
 * is the fallback for when a slug has been renamed behind us.
 */
const CATEGORY_ALIASES: Record<string, { slugs: string[]; name: RegExp }> = {
  products: { slugs: ['physical-products', 'products'], name: /product/i },
  services: { slugs: ['services'], name: /service/i },
  experiences: { slugs: ['experiences'], name: /experience/i },
}

function resolveCategory(categories: ApiCategory[], type: string): ApiCategory | undefined {
  const alias = CATEGORY_ALIASES[type]
  if (!alias) return undefined

  for (const slug of alias.slugs) {
    const match = findCategoryBySlug(categories, slug)
    if (match) return match
  }
  return categories.find((category) => alias.name.test(category.name))
}

export function BrowsePage() {
  const { type = 'featured' } = useParams()
  const dispatch = useAppDispatch()
  const [query, setQuery] = useState('')
  const [priceRange, setPriceRange] = useState<PriceRangeOption>('all')
  const [shnouponOnly, setShnouponOnly] = useState(false)
  const [sort, setSort] = useState<ListingSortOption>('relevance')
  const meta = TITLES[type] ?? { title: 'Browse', subtitle: 'Discover registered businesses' }

  // Recently viewed has its own endpoint; the rest come from the shared feed.
  const isRecent = type === 'recently-viewed'
  const needsCategory = type in CATEGORY_ALIASES

  const categories = useAppSelector(selectCategories)
  const categoriesStatus = useAppSelector(selectCategoriesStatus)
  const categoriesError = useAppSelector(selectCategoriesError)
  const videos = useAppSelector(selectBrowseVideos)
  const videosStatus = useAppSelector(selectBrowseVideosStatus)
  const videosError = useAppSelector(selectBrowseVideosError)
  const recent = useAppSelector(selectRecentlyViewed)
  const recentStatus = useAppSelector(selectRecentlyViewedStatus)
  const recentError = useAppSelector(selectRecentlyViewedError)
  /* The chosen place, sent so the page is filtered server-side. */
  const locationQuery = useAppSelector(selectLocationQuery)
  const locationKey = JSON.stringify(locationQuery)

  const category = useMemo(
    () => (needsCategory ? resolveCategory(categories, type) : undefined),
    [categories, needsCategory, type],
  )

  // The tree is only needed to turn a route segment into a category id.
  useEffect(() => {
    if (needsCategory && categoriesStatus === 'idle') void dispatch(fetchCategories())
  }, [dispatch, needsCategory, categoriesStatus])

  useEffect(() => {
    if (isRecent) {
      const promise = dispatch(loadRecentlyViewed())
      return () => promise.abort()
    }
    // Hold the request until the id is known, so the first page is already
    // filtered rather than showing everything and then narrowing.
    if (needsCategory && !category) return

    const promise = dispatch(
      fetchBrowseVideos({
        page: 1,
        per_page: BROWSE_PER_PAGE,
        ...(category ? { category_id: category.id } : {}),
        ...JSON.parse(locationKey),
      }),
    )
    return () => promise.abort()
  }, [dispatch, isRecent, needsCategory, category, locationKey])

  const listings = useMemo(
    // "See all" of a homepage or category row, so it leaves out the sellerless
    // web cards those rows leave out.
    () => (isRecent ? recent : videos.filter(hasSeller).map(videoToListing)),
    [isRecent, recent, videos],
  )

  /** The tree loaded but holds nothing matching this route segment. */
  const categoryMissing = needsCategory && categoriesStatus === 'succeeded' && !category

  const loading = isRecent
    ? recentStatus === 'loading'
    : videosStatus === 'loading' || (needsCategory && categoriesStatus === 'loading')

  const error = isRecent ? recentError : (categoriesError ?? videosError)

  const retry = () => {
    if (isRecent) {
      void dispatch(loadRecentlyViewed())
      return
    }
    if (needsCategory && !category) {
      void dispatch(fetchCategories())
      return
    }
    void dispatch(
      fetchBrowseVideos({
        page: 1,
        per_page: BROWSE_PER_PAGE,
        ...(category ? { category_id: category.id } : {}),
        ...locationQuery,
      }),
    )
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title={meta.title}
        // The count is only honest once the request has settled.
        subtitle={
          loading || error ? meta.subtitle : `${meta.subtitle} · ${listings.length} results`
        }
        crumbs={[{ label: meta.title }]}
      />

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] font-medium text-red-700"
        >
          {error}{' '}
          <button
            type="button"
            onClick={retry}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </p>
      )}

      {!loading && listings.length > 0 && (
        <CollectionToolbar
          query={query}
          onQueryChange={setQuery}
          placeholder={`Search ${meta.title.toLowerCase()}...`}
          priceRange={priceRange}
          onPriceRangeChange={setPriceRange}
          shnouponOnly={shnouponOnly}
          onShnouponOnlyChange={setShnouponOnly}
          sort={sort}
          onSortChange={setSort}
        />
      )}

      {loading && listings.length === 0 ? (
        <div aria-busy="true" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 10 }, (_, index) => (
            <div key={index}>
              <div className="aspect-square animate-pulse rounded-xl bg-slate-200" />
              <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="mt-1.5 h-3 w-1/2 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : (
        <ListingGrid
          listings={filterAndSortListings(listings, { query, priceRange, shnouponOnly, sort })}
          emptyMessage={
            categoryMissing
              ? 'This section is not available yet. Try another category.'
              : isRecent
                ? 'Nothing here yet — listings you open will show up on this page.'
                : 'No listings to show just yet. Check back soon.'
          }
        />
      )}
    </div>
  )
}
