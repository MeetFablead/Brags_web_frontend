import { useIsAppViewport } from '@/hooks/useIsAppViewport'
import { Search } from 'lucide-react'

export type ListingSortOption = 'relevance' | 'newest' | 'price-asc' | 'price-desc'
export type PriceRangeOption = 'all' | 'under-25' | '25-100' | 'over-100'

interface CollectionToolbarProps {
  query: string
  onQueryChange: (q: string) => void
  placeholder?: string
  sort: ListingSortOption
  onSortChange: (sort: ListingSortOption) => void
  priceRange?: PriceRangeOption
  onPriceRangeChange?: (range: PriceRangeOption) => void
  shnouponOnly?: boolean
  onShnouponOnlyChange?: (value: boolean) => void
}

/**
 * Reusable in-page search, filter, and sort toolbar for category,
 * business profile, and collection pages.
 */
export function CollectionToolbar({
  query,
  onQueryChange,
  placeholder = 'Search within this collection...',
  sort,
  onSortChange,
  priceRange,
  onPriceRangeChange,
  shnouponOnly,
  onShnouponOnlyChange,
}: CollectionToolbarProps) {
  /*
   * The app shortens the sort labels, which a `max-lg:` class cannot do: the
   * text of an `<option>` is content, not style. Everything else here is left
   * to CSS. The first render is the website's wording, so the website — which
   * is the only place that can be server-rendered — never flashes.
   */
  const isApp = useIsAppViewport()
  const sortPrefix = isApp ? '' : 'Sort: '

  return (
    /*
      Two layouts. The app view stacks the controls on the page background:
      the search takes a full row, the filters sit under it. The website keeps
      the single bordered row it has always had, so only `lg:` carries the
      panel chrome.
    */
    <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:rounded-xl lg:border lg:border-slate-200 lg:bg-slate-50/70 lg:p-3">
      <div className="relative lg:min-w-[200px] lg:flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="focus:border-accent-500 h-9 w-full rounded-full border border-slate-300 bg-white pr-4 pl-9 text-[13px] outline-none"
        />
      </div>

      {/*
        One row in the app, as on the phone: the filters never wrap onto a
        second line. On a narrow handset they scroll sideways instead, which
        keeps the grid where the eye expects it. The website still wraps,
        since there the chips share a line with the search box.
      */}
      <div className="no-scrollbar flex items-center gap-2 max-lg:-mx-4 max-lg:overflow-x-auto max-lg:px-4 lg:flex-wrap">
        {priceRange !== undefined && onPriceRangeChange && (
          <select
            value={priceRange}
            onChange={(e) => onPriceRangeChange(e.target.value as PriceRangeOption)}
            aria-label="Filter by price"
            className="h-9 shrink-0 rounded-full border border-slate-300 bg-white px-3.5 text-[12px] font-medium text-slate-700 outline-none max-lg:px-3"
          >
            <option value="all">All prices</option>
            <option value="under-25">Under £25</option>
            <option value="25-100">£25 – £100</option>
            <option value="over-100">£100+</option>
          </select>
        )}

        {shnouponOnly !== undefined && onShnouponOnlyChange && (
          <label className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 text-[12px] font-medium whitespace-nowrap text-slate-700 max-lg:px-3">
            <input
              type="checkbox"
              checked={shnouponOnly}
              onChange={(e) => onShnouponOnlyChange(e.target.checked)}
              className="accent-accent-500 h-3.5 w-3.5"
            />
            {/* The app has no room for the qualifier; the website keeps it. */}
            <span className="lg:hidden">Shnoupons</span>
            <span className="max-lg:hidden">Shnoupons only</span>
          </label>
        )}

        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as ListingSortOption)}
          aria-label="Sort results"
          className="h-9 shrink-0 rounded-full border border-slate-300 bg-white px-3.5 text-[12px] font-medium text-slate-700 outline-none max-lg:px-3"
        >
          <option value="relevance">{sortPrefix}Relevance</option>
          <option value="newest">{sortPrefix}Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>
    </div>
  )
}
