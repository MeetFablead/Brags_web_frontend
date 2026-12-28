import type {
  ListingSortOption,
  PriceRangeOption,
} from '@/components/catalogue/CollectionToolbar'
import type { Listing } from '@/types/catalogue'

export function filterAndSortListings(
  listings: Listing[],
  {
    query,
    priceRange,
    shnouponOnly,
    sort,
  }: {
    query: string
    priceRange: PriceRangeOption
    shnouponOnly: boolean
    sort: ListingSortOption
  },
): Listing[] {
  const q = query.trim().toLowerCase()

  const filtered = listings.filter((item) => {
    if (
      q &&
      !item.title.toLowerCase().includes(q) &&
      !item.businessName.toLowerCase().includes(q)
    ) {
      return false
    }

    if (shnouponOnly && !item.offer) {
      return false
    }

    if (priceRange !== 'all') {
      const price = item.price
      if (price === undefined) return false
      if (priceRange === 'under-25' && price >= 25) return false
      if (priceRange === '25-100' && (price < 25 || price > 100)) return false
      if (priceRange === 'over-100' && price <= 100) return false
    }

    return true
  })

  if (sort === 'price-asc') {
    filtered.sort((a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER))
  } else if (sort === 'price-desc') {
    filtered.sort((a, b) => (b.price ?? -1) - (a.price ?? -1))
  } else if (sort === 'newest') {
    filtered.reverse()
  }

  return filtered
}
