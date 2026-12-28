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
  return (
    <div className="mb-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative min-w-[200px] flex-1">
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

      <div className="flex flex-wrap items-center gap-2">
        {priceRange !== undefined && onPriceRangeChange && (
          <select
            value={priceRange}
            onChange={(e) => onPriceRangeChange(e.target.value as PriceRangeOption)}
            aria-label="Filter by price"
            className="h-9 rounded-full border border-slate-300 bg-white px-3.5 text-[12px] font-medium text-slate-700 outline-none"
          >
            <option value="all">All prices</option>
            <option value="under-25">Under £25</option>
            <option value="25-100">£25 – £100</option>
            <option value="over-100">£100+</option>
          </select>
        )}

        {shnouponOnly !== undefined && onShnouponOnlyChange && (
          <label className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 text-[12px] font-medium text-slate-700">
            <input
              type="checkbox"
              checked={shnouponOnly}
              onChange={(e) => onShnouponOnlyChange(e.target.checked)}
              className="accent-accent-500 h-3.5 w-3.5"
            />
            Shnoupons only
          </label>
        )}

        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as ListingSortOption)}
          aria-label="Sort results"
          className="h-9 rounded-full border border-slate-300 bg-white px-3.5 text-[12px] font-medium text-slate-700 outline-none"
        >
          <option value="relevance">Sort: Relevance</option>
          <option value="newest">Sort: Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>
    </div>
  )
}
