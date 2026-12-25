import { ListingCard } from '@/components/catalogue/ListingCard'
import type { Listing } from '@/types/catalogue'

interface ListingGridProps {
  listings: Listing[]
  emptyMessage?: string
  /** Passed through: only a seller's own profile flashes the Shnoupon badge. */
  showShnouponBadge?: boolean
}

export function ListingGrid({
  listings,
  emptyMessage = 'Nothing to show yet.',
  showShnouponBadge = false,
}: ListingGridProps) {
  if (listings.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-[13px] text-slate-500">
        {emptyMessage}
      </p>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} showShnouponBadge={showShnouponBadge} />
      ))}
    </div>
  )
}
