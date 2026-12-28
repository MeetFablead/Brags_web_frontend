import { toApiSort, type VideoFeedParams } from '@/api/catalogue'
import { CollectionToolbar, type ListingSortOption } from '@/components/catalogue/CollectionToolbar'
import { ListingGrid } from '@/components/catalogue/ListingGrid'
import { PageHeader } from '@/components/layout/PageHeader'
import { filterAndSortListings } from '@/lib/filterListings'
import { hasSeller, videoToListing } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectLocationQuery } from '@/store/locationSlice'
import {
  fetchBrowseVideos,
  selectBrowseVideos,
  selectBrowseVideosError,
  selectBrowseVideosStatus,
} from '@/store/catalogueSlice'
import type { Listing } from '@/types/catalogue'
import { useEffect, useMemo, useState } from 'react'

const BRAGDROP_MAX_PRICE = 20
const BRAGDROP_FETCH_LIMIT = 50

type Under20Range = 'all' | 'under-5' | '5-10' | '10-20'

function isEligibleBragDropListing(listing: Listing): boolean {
  if (listing.priceMode === 'hidden' || listing.priceMode === 'on-application') return false
  return listing.price !== undefined && listing.price > 0 && listing.price < BRAGDROP_MAX_PRICE
}

/**
 * Dedicated BragDrop browsing page ("Big Finds. Small Prices.").
 * Automatically displays published listings priced strictly below £20 and
 * excludes any listing without a specified price. Kept separate from Offers.
 */
export function BragDropPage() {
  const dispatch = useAppDispatch()
  const rawVideos = useAppSelector(selectBrowseVideos)
  const status = useAppSelector(selectBrowseVideosStatus)
  const error = useAppSelector(selectBrowseVideosError)
  /* The chosen place, sent so the page is filtered server-side. */
  const locationQuery = useAppSelector(selectLocationQuery)
  const locationKey = JSON.stringify(locationQuery)

  const [query, setQuery] = useState('')
  const [under20Range, setUnder20Range] = useState<Under20Range>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [shnouponOnly, setShnouponOnly] = useState(false)
  const [sort, setSort] = useState<ListingSortOption>('relevance')

  const apiParams: VideoFeedParams = useMemo(() => {
    const trimmed = query.trim()
    return {
      page: 1,
      per_page: BRAGDROP_FETCH_LIMIT,
      under_price:
        under20Range === 'under-5'
          ? 5
          : under20Range === '5-10'
            ? 10
            : BRAGDROP_MAX_PRICE,
      ...(under20Range === '5-10' ? { min_price: 5 } : {}),
      ...(under20Range === '10-20' ? { min_price: 10 } : {}),
      ...(trimmed ? { q: trimmed } : {}),
      ...(shnouponOnly ? { shnoupons_only: 1 as const } : {}),
      ...(toApiSort(sort) ? { sort: toApiSort(sort) } : {}),
      ...JSON.parse(locationKey),
    }
  }, [query, under20Range, shnouponOnly, sort, locationKey])

  useEffect(() => {
    const promise = dispatch(fetchBrowseVideos(apiParams))
    return () => promise.abort()
  }, [dispatch, apiParams])

  const eligibleItems = useMemo(() => {
    return rawVideos
      .filter(hasSeller)
      .map((item) => ({
        category: item.category_name?.trim() || '',
        listing: videoToListing(item),
      }))
      .filter(({ listing }) => isEligibleBragDropListing(listing))
  }, [rawVideos])

  const categories = useMemo(() => {
    const names = new Set<string>()
    for (const entry of eligibleItems) {
      if (entry.category) names.add(entry.category)
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b))
  }, [eligibleItems])

  const filtered = useMemo(() => {
    const bySubFilters = eligibleItems
      .filter(({ category, listing }) => {
        if (categoryFilter !== 'all' && category !== categoryFilter) return false
        const price = listing.price ?? 0
        if (under20Range === 'under-5' && price >= 5) return false
        if (under20Range === '5-10' && (price < 5 || price >= 10)) return false
        if (under20Range === '10-20' && (price < 10 || price >= BRAGDROP_MAX_PRICE)) return false
        return true
      })
      .map(({ listing }) => listing)

    return filterAndSortListings(bySubFilters, {
      query,
      priceRange: 'all',
      shnouponOnly,
      sort,
    })
  }, [eligibleItems, categoryFilter, under20Range, query, shnouponOnly, sort])

  const isLoading = (status === 'idle' || status === 'loading') && rawVideos.length === 0

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="BragDrop – Big Finds. Small Prices."
        subtitle={
          isLoading
            ? 'Loading under-£20 finds...'
            : `${filtered.length} ${filtered.length === 1 ? 'listing' : 'listings'} priced under £20`
        }
        crumbs={[{ label: 'BragDrop' }]}
      />

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {error}{' '}
          <button
            type="button"
            onClick={() => void dispatch(fetchBrowseVideos(apiParams))}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </p>
      )}

      <CollectionToolbar
        query={query}
        onQueryChange={setQuery}
        placeholder="Search BragDrop finds under £20..."
        shnouponOnly={shnouponOnly}
        onShnouponOnlyChange={setShnouponOnly}
        sort={sort}
        onSortChange={setSort}
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <select
          value={under20Range}
          onChange={(e) => setUnder20Range(e.target.value as Under20Range)}
          aria-label="Filter BragDrop price range"
          className="h-9 rounded-full border border-slate-300 bg-white px-3.5 text-[12px] font-medium text-slate-700 outline-none"
        >
          <option value="all">All under £20</option>
          <option value="under-5">Under £5</option>
          <option value="5-10">£5 – £9.99</option>
          <option value="10-20">£10 – £19.99</option>
        </select>

        {categories.length > 0 && (
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter BragDrop by category"
            className="h-9 rounded-full border border-slate-300 bg-white px-3.5 text-[12px] font-medium text-slate-700 outline-none"
          >
            <option value="all">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        )}
      </div>

      {isLoading ? (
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
          listings={filtered}
          emptyMessage="No published listings priced under £20 are available right now."
        />
      )}
    </div>
  )
}
