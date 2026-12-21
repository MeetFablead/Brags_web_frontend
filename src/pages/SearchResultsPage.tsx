import { ListingCard } from '@/components/catalogue/ListingCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { FilterSheet } from '@/components/modals/FilterSheet'
import { LocationPickerSheet } from '@/components/modals/LocationPickerSheet'
import { allListings, suggestedSearches, webCards } from '@/data/homeContent'
import { cn } from '@/lib/cn'
import { emptyFilters, type SearchFilters } from '@/lib/searchFilters'
import type { Listing } from '@/types/catalogue'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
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
export function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q')?.trim() ?? ''
  const mode: Mode = searchParams.get('mode') === 'classic' ? 'classic' : 'ai'

  const [location, setLocation] = useState(searchParams.get('location') ?? 'United Kingdom')
  const [filters, setFilters] = useState<SearchFilters>({
    ...emptyFilters,
    category: searchParams.get('category') ?? emptyFilters.category,
  })
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [locationOpen, setLocationOpen] = useState(false)

  const setMode = (next: Mode) => {
    const params = new URLSearchParams(searchParams)
    params.set('mode', next)
    setSearchParams(params, { replace: true })
  }

  // No API yet: results are drawn from the fixtures and filtered locally.
  const businessResults = useMemo(() => {
    const pool = allListings.filter((listing) => listing.source === 'business')
    return applyFilters(pool, filters)
  }, [filters])

  const externalResults = mode === 'ai' ? webCards.slice(0, 3) : []
  const total = businessResults.length + externalResults.length
  const activeFilters = describeFilters(filters)

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 pt-4 pb-10">
      <PageHeader
        title={query ? `Results for “${query}”` : 'Search'}
        subtitle={`${total} ${total === 1 ? 'result' : 'results'}`}
        crumbs={[{ label: 'Search' }]}
      />

      {/* AI / Classic toggle */}
      <div role="tablist" aria-label="Search mode" className="bg-tile mb-3 grid w-full max-w-sm grid-cols-2 rounded-full p-1">
        {(
          [
            { id: 'ai', label: 'AI Search', icon: FaWandMagicSparkles },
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
        </button>

        {activeFilters.map((chip) => (
          <Chip key={chip.key} label={chip.label} onClear={chip.clear(filters, setFilters)} />
        ))}

        <button
          type="button"
          onClick={() => setFiltersOpen(true)}
          className="hover:border-accent-400 ml-auto flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-1.5 text-[12px] font-bold text-slate-700 transition"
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

      {total === 0 ? (
        <EmptyState query={query} onClearFilters={() => setFilters(emptyFilters)} />
      ) : (
        <>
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

function applyFilters(listings: Listing[], filters: SearchFilters) {
  const min = filters.minPrice ? Number(filters.minPrice) : undefined
  const max = filters.maxPrice ? Number(filters.maxPrice) : undefined

  return listings.filter((listing) => {
    if (filters.shnouponsOnly && !listing.offer) return false
    if (min !== undefined && (listing.price ?? 0) < min) return false
    if (max !== undefined && (listing.price ?? Infinity) > max) return false
    return true
  })
}

/** Turns the filter state into clearable chips. */
function describeFilters(filters: SearchFilters) {
  const chips: {
    key: string
    label: string
    clear: (
      current: SearchFilters,
      set: (next: SearchFilters) => void,
    ) => () => void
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

function EmptyState({ query, onClearFilters }: { query: string; onClearFilters: () => void }) {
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
          {suggestedSearches.map((suggestion) => (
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
