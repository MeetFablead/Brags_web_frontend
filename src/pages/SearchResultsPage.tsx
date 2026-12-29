import type { ListingSortOption } from '@/components/catalogue/CollectionToolbar'
import { isGenericBrandName } from '@/api/brands'
import { ListingCard } from '@/components/catalogue/ListingCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { FilterSheet } from '@/components/modals/FilterSheet'
import { LocationPickerSheet } from '@/components/modals/LocationPickerSheet'
import { suggestedSearches } from '@/data/homeContent'
import { isBragTag, listingSlug } from '@/lib/bragTag'
import { cn } from '@/lib/cn'
import { filterAndSortListings } from '@/lib/filterListings'
import { emptyFilters, type SearchFilters } from '@/lib/searchFilters'
import { videoToListing } from '@/lib/videoListing'
import type { Listing } from '@/types/catalogue'
import { fetchVideoByBragTag, toApiSort } from '@/api/catalogue'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  selectLocationQuery,
  selectRadiusUnit,
  selectSearchRadius,
  selectSelectedLocation,
  setSelectedLocation,
} from '@/store/locationSlice'
import {
  runAiSearch,
  runAiWebSearch,
  searchVideoResults,
  selectAiError,
  selectAiRegistered,
  selectAiStatus,
  selectAiSuggestions,
  selectAiTotal,
  selectAiWebCards,
  selectVideoSearchBrands,
} from '@/store/catalogueSlice'
import type { AiSearchPayload } from '@/api/catalogue'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  FaArrowUpRightFromSquare,
  FaLocationDot,
  FaMagnifyingGlass,
  FaSliders,
  FaTag,
  FaWandMagicSparkles,
  FaXmark,
} from 'react-icons/fa6'

type Mode = 'ai' | 'classic'

/** Screen 4 — Search Results. */
/**
 * Drops repeated records, keeping the first.
 *
 * ⚠ The search endpoints can return the same item twice — the classic route
 * returned id 29 twice for "Nike" — which would collide as React keys and
 * show the consumer the same card side by side.
 */
function uniqueById(listings: Listing[]): Listing[] {
  const seen = new Set<string>()
  return listings.filter((listing) => {
    if (seen.has(listing.id)) return false
    seen.add(listing.id)
    return true
  })
}

export function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const query = searchParams.get('q')?.trim() ?? ''
  const mode: Mode = searchParams.get('mode') === 'classic' ? 'classic' : 'ai'

  /*
   * The shared scope, not a page-local copy. Held locally it drifted: the chip
   * showed what was picked here while the request kept using the header's
   * location, so the results did not match the label above them.
   */
  const location = useAppSelector(selectSelectedLocation)
  const setLocation = (value: string) => dispatch(setSelectedLocation(value))
  const [sort, setSort] = useState<ListingSortOption>('relevance')
  const [filters, setFilters] = useState<SearchFilters>({
    ...emptyFilters,
    category: searchParams.get('category') ?? emptyFilters.category,
  })
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [locationOpen, setLocationOpen] = useState(false)

  /*
   * A BragTag is an exact reference, not a search term (brief item 31), so
   * typing `BR000139` opens that listing instead of ranking results around it.
   * An unknown tag falls through to the ordinary search rather than dead-ending
   * — the free-text search may still find it quoted in a description.
   */
  useEffect(() => {
    if (!isBragTag(query)) return

    const controller = new AbortController()
    fetchVideoByBragTag(query, controller.signal)
      .then((item) => {
        if (controller.signal.aborted || !item) return
        navigate(
          `/listing/${listingSlug(String(item.id), item.title || item.caption, item.brags_tag)}`,
          { replace: true },
        )
      })
      .catch(() => {
        // Falls back to the search results already being fetched below.
      })

    return () => controller.abort()
  }, [query, navigate])

  const setMode = (next: Mode) => {
    const params = new URLSearchParams(searchParams)
    params.set('mode', next)
    setSearchParams(params, { replace: true })
  }

  const dispatch = useAppDispatch()
  const registered = useAppSelector(selectAiRegistered)
  const webCards = useAppSelector(selectAiWebCards)
  const suggestions = useAppSelector(selectAiSuggestions)
  const serverTotal = useAppSelector(selectAiTotal)
  const rawBrands = useAppSelector(selectVideoSearchBrands)
  const brands = useMemo(
    () => rawBrands.filter((b) => !isGenericBrandName(b.store_name)),
    [rawBrands],
  )
  const searchStatus = useAppSelector(selectAiStatus)
  const searchError = useAppSelector(selectAiError)
  const radiusMiles = useAppSelector(selectSearchRadius)
  const radiusUnit = useAppSelector(selectRadiusUnit)

  /*
   * The same filter the home rows and the hub pages send. Built by the store
   * so search cannot drift from them: it applies the "omit, never send empty"
   * rules in one place, including dropping `location` for Worldwide and
   * `radius_miles` for a scope that has no centre.
   */
  const locationQuery = useAppSelector(selectLocationQuery)
  const locationKey = JSON.stringify(locationQuery)

  // Whether the chip should show a distance at all.
  const radiusApplies = locationQuery.radius_miles !== undefined

  /**
   * The search request.
   *
   * Filters go to the server rather than being applied to the response: the
   * API owns paging and totals, so filtering locally would contradict them.
   * Price bounds are omitted when blank — `0` is a real bound, not "unset".
   */
  const payload = useMemo<AiSearchPayload>(() => {
    const min = filters.minPrice.trim()
    const max = filters.maxPrice.trim()
    const effectiveQuery = filters.attribute ? `${query} ${filters.attribute}`.trim() : query
    return {
      query: effectiveQuery,
      mode,
      ...(JSON.parse(locationKey) as Record<string, unknown>),
      filters: {
        ...(filters.category !== emptyFilters.category ? { category: filters.category } : {}),
        ...(min !== '' && Number.isFinite(Number(min)) ? { min_price: Number(min) } : {}),
        // A ceiling with no floor is read as "under X", which also drops the
        // unpriced items that `max_price` would otherwise let through.
        ...(max !== '' && Number.isFinite(Number(max))
          ? min === ''
            ? { under_price: Number(max) }
            : { max_price: Number(max) }
          : {}),
        shnoupons_only: filters.shnouponsOnly,
      },
      page: 1,
      per_page: 24,
      // The toolbar's values are hyphenated; the API's are not.
      sort: toApiSort(sort),
      // Registered results paint without waiting on the external web search,
      // which is fetched alongside and merged in when it lands.
      include_ai_web: false,
    }
  }, [query, mode, locationKey, filters, sort])

  // The server rejects a request with no query, location or filters at all.
  useEffect(() => {
    if (!query) return
    const promise = dispatch(runAiSearch(payload))
    return () => promise.abort()
  }, [dispatch, query, payload])

  /**
   * External web cards, requested in parallel with the search above.
   *
   * Keyed on the query alone: the web search takes no filters, so re-running
   * it when a price bound changes would re-fetch an identical answer. Only the
   * AI mode shows web cards at all.
   */
  useEffect(() => {
    if (!query || mode !== 'ai') return
    const promise = dispatch(runAiWebSearch({ query }))
    return () => promise.abort()
  }, [dispatch, query, mode])

  /**
   * Matching businesses, for the row above the results.
   *
   * `search/ai` returns no `brands`, so this still has to come from the older
   * `customer/videos/search`. Deliberately keyed on the query and location
   * only — brands do not change when a price filter does, so re-fetching them
   * on every filter edit would be a wasted request.
   */
  useEffect(() => {
    if (!query) return
    const promise = dispatch(
      searchVideoResults({
        q: query,
        ...(JSON.parse(locationKey) as Record<string, unknown>),
      }),
    )
    return () => promise.abort()
  }, [dispatch, query, locationKey])

  // Registered business content and AI-discovered web cards are kept apart so
  // the two stay visually distinguishable (brief §05).
  const businessResults = useMemo(
    () =>
      filterAndSortListings(uniqueById(registered.map(videoToListing)), {
        query: filters.attribute,
        priceRange: 'all',
        shnouponOnly: false,
        sort,
      }),
    [registered, filters.attribute, sort],
  )
  const externalResults = useMemo(
    // The brief caps external recommendations at three, and Classic Search
    // covers registered content only.
    () => (mode === 'ai' ? uniqueById(webCards.map(videoToListing)).slice(0, 3) : []),
    [webCards, mode],
  )

  const isSearching = searchStatus === 'loading'
  const total = serverTotal || businessResults.length + externalResults.length
  const activeFilters = describeFilters(filters)

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 pt-4 pb-10">
      <PageHeader
        title={query ? `Results for “${query}”` : 'Search'}
        subtitle={isSearching ? 'Searching...' : `${total} ${total === 1 ? 'result' : 'results'}`}
        crumbs={[{ label: 'Search' }]}
      />

      {searchError && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {searchError}
          {query && (
            <>
              {' '}
              <button
                type="button"
                onClick={() => void dispatch(runAiSearch(payload))}
                className="font-semibold underline underline-offset-2"
              >
                Try again
              </button>
            </>
          )}
        </p>
      )}

      {/* AI / Classic toggle */}
      <div
        role="tablist"
        aria-label="Search mode"
        className="bg-tile mb-3 grid w-full max-w-sm grid-cols-2 rounded-full p-1"
      >
        {(
          [
            { id: 'ai', label: 'Ask Wyn', icon: FaWandMagicSparkles },
            { id: 'classic', label: 'Classic Search', icon: FaMagnifyingGlass },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={mode === tab.id}
            tabIndex={mode === tab.id ? 0 : -1}
            onClick={() => setMode(tab.id)}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-full py-2 text-[12px] font-bold transition',
              mode === tab.id ? 'text-navy-800 bg-white shadow-sm' : 'text-slate-500',
            )}
          >
            <tab.icon className="h-3 w-3" aria-hidden="true" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active query / location / filter chips */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {query && (
          <Chip
            icon={<FaMagnifyingGlass className="h-2.5 w-2.5" aria-hidden="true" />}
            label={query}
            onClear={() => {
              const params = new URLSearchParams(searchParams)
              params.delete('q')
              setSearchParams(params, { replace: true })
            }}
          />
        )}

        <button
          type="button"
          onClick={() => setLocationOpen(true)}
          className="bg-tile text-navy-800 hover:bg-tile-hover flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold transition"
        >
          <FaLocationDot className="text-accent-500 h-2.5 w-2.5" aria-hidden="true" />
          {location}
          {radiusApplies && radiusMiles !== null && (
            <span className="font-medium text-slate-500">
              within {radiusMiles} {radiusUnit}
            </span>
          )}
        </button>

        {activeFilters.map((chip) => (
          <Chip key={chip.key} label={chip.label} onClear={chip.clear(filters, setFilters)} />
        ))}

        <div className="ml-auto flex items-center gap-2">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as ListingSortOption)}
            aria-label="Sort search results"
            className="h-8 rounded-full border border-slate-300 bg-white px-3 text-[12px] font-medium text-slate-700 outline-none"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="hover:border-accent-400 flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-1.5 text-[12px] font-bold text-slate-700 transition"
          >
            <FaSliders className="h-3 w-3" aria-hidden="true" />
            Filters
            {activeFilters.length > 0 && (
              <span className="bg-accent-500 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] font-bold text-white">
                {activeFilters.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {isSearching && businessResults.length === 0 ? (
        <div aria-busy="true" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index}>
              <div className="aspect-square animate-pulse rounded-xl bg-slate-200" />
              <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="mt-1.5 h-3 w-1/2 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : total === 0 && brands.length === 0 ? (
        <EmptyState
          query={query}
          onClearFilters={() => setFilters(emptyFilters)}
          suggestions={suggestions}
        />
      ) : (
        <>
          {brands.length > 0 && (
            <section aria-label="Matching businesses" className="mb-6">
              <h2 className="mb-3 text-base font-bold text-slate-900 sm:text-lg">Businesses</h2>
              <ul className="flex flex-wrap gap-3">
                {brands.map((brand) => (
                  <li key={`${brand.seller_id ?? 'b'}-${brand.brand_id ?? brand.store_name}`}>
                    <Link
                      to={`/business/${brand.seller_id ?? brand.brand_id ?? ''}`}
                      className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1.5 pr-4 pl-1.5 transition hover:border-slate-300 hover:shadow-sm"
                    >
                      <img
                        src={brand.avatar_url}
                        alt=""
                        loading="lazy"
                        className="h-8 w-8 shrink-0 rounded-full object-cover"
                      />
                      <span className="min-w-0">
                        <span className="block text-[13px] font-bold text-slate-900">
                          {brand.store_name}
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          {brand.follower_count}{' '}
                          {brand.follower_count === 1 ? 'follower' : 'followers'}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {businessResults.length > 0 && (
            <section
              aria-label="Results from registered businesses"
              className="bg-tile rounded-2xl border border-slate-200 p-4 sm:p-5"
            >
              <h2 className="mb-4 text-base font-bold text-slate-900 sm:text-lg">
                {query ? `Search results – “${query}”` : 'Search results'}
              </h2>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
                {businessResults.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            </section>
          )}

          {externalResults.length > 0 && (
            <section aria-label="Results from the open web" className="mt-6">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                  Also found on the web
                </h2>
                <span className="bg-website text-navy-900 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold">
                  <FaArrowUpRightFromSquare className="h-2.5 w-2.5" aria-hidden="true" />
                  Not a registered Brags business
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
                {externalResults.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <FilterSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={filters}
        onChange={setFilters}
      />
      <LocationPickerSheet
        open={locationOpen}
        onClose={() => setLocationOpen(false)}
        location={location}
        onLocationChange={setLocation}
      />
    </div>
  )
}

/*
 * The old client-side `applyFilters` is gone: `search/ai` applies price,
 * category and shnoupons-only server-side and reports the matching `total`.
 * Filtering the response again would contradict that total, and would have
 * dropped every result whose price is the unparsed string "£0.00".
 */

/** Turns the filter state into clearable chips. */
function describeFilters(filters: SearchFilters) {
  const chips: {
    key: string
    label: string
    clear: (current: SearchFilters, set: (next: SearchFilters) => void) => () => void
  }[] = []

  if (filters.category !== emptyFilters.category) {
    chips.push({
      key: 'category',
      label: filters.category,
      clear: (current, set) => () => set({ ...current, category: emptyFilters.category }),
    })
  }

  if (filters.minPrice || filters.maxPrice) {
    chips.push({
      key: 'price',
      label: `£${filters.minPrice || '0'} – £${filters.maxPrice || 'any'}`,
      clear: (current, set) => () => set({ ...current, minPrice: '', maxPrice: '' }),
    })
  }

  if (filters.shnouponsOnly) {
    chips.push({
      key: 'shnoupons',
      label: 'Shnoupons only',
      clear: (current, set) => () => set({ ...current, shnouponsOnly: false }),
    })
  }

  return chips
}

function Chip({
  icon,
  label,
  onClear,
}: {
  icon?: React.ReactNode
  label: string
  onClear: () => void
}) {
  return (
    <span className="bg-navy-700 flex items-center gap-1.5 rounded-full py-1.5 pr-1.5 pl-3 text-[12px] font-semibold text-white">
      {icon}
      {label}
      <button
        type="button"
        onClick={onClear}
        aria-label={`Clear ${label}`}
        className="grid h-4 w-4 place-items-center rounded-full bg-white/20 transition hover:bg-white/35"
      >
        <FaXmark className="h-2 w-2" aria-hidden="true" />
      </button>
    </span>
  )
}

function EmptyState({
  query,
  onClearFilters,
  suggestions,
}: {
  query: string
  onClearFilters: () => void
  /** Served by `search/ai`; falls back to the static list. */
  suggestions: string[]
}) {
  const chips = suggestions.length > 0 ? suggestions : suggestedSearches

  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
      <span className="bg-tile text-accent-500 mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full">
        <FaMagnifyingGlass className="h-5 w-5" aria-hidden="true" />
      </span>
      <h2 className="text-navy-800 text-base font-bold">
        {query ? `No results for “${query}”` : 'Nothing matches those filters'}
      </h2>
      <p className="mt-1 text-[13px] text-slate-500">
        Try a different wording, widen your location, or clear your filters.
      </p>

      <button
        type="button"
        onClick={onClearFilters}
        className="hover:border-accent-400 mt-4 rounded-full border border-slate-300 bg-white px-5 py-2 text-[12px] font-semibold text-slate-700 transition"
      >
        Clear filters
      </button>

      <div className="mt-7">
        <p className="flex items-center justify-center gap-1.5 text-[12px] font-bold text-slate-700">
          <FaTag className="text-accent-500 h-3 w-3" aria-hidden="true" />
          Try one of these
        </p>
        <ul className="mt-3 flex flex-wrap justify-center gap-2">
          {chips.map((suggestion) => (
            <li key={suggestion}>
              <Link
                to={`/search?q=${encodeURIComponent(suggestion)}`}
                className="bg-tile text-navy-800 hover:bg-tile-hover block rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition"
              >
                {suggestion}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
