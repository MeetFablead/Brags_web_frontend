import { ListingCard } from '@/components/catalogue/ListingCard'
import { CAROUSEL_ITEM, MobileCarousel } from '@/components/home/MobileCarousel'
import { SectionHeading } from '@/components/home/SectionHeading'
import type { Listing } from '@/types/catalogue'

interface ListingSectionProps {
  id: string
  title: string
  listings: Listing[]
  actionLabel?: string
  actionTo?: string
  /** Shows a placeholder grid in place of the cards. */
  loading?: boolean
  /** Inline API error, shown above the grid. */
  error?: string | null
  /** Called by the error alert's retry button. */
  onRetry?: () => void
  /** Shown when the request succeeded but returned nothing. */
  emptyMessage?: string
}

/**
 * One row of listings, six-up on a desktop and three-up on a tablet. Anything
 * past the first row is reached by scrolling sideways, never by wrapping, so
 * the section is always one card tall and "See all" stays the way to the rest.
 */
export function ListingSection({
  id,
  title,
  listings,
  actionLabel,
  actionTo,
  loading = false,
  error = null,
  onRetry,
  emptyMessage,
}: ListingSectionProps) {
  const showSkeleton = loading && listings.length === 0
  const showEmpty = !loading && !error && listings.length === 0 && Boolean(emptyMessage)

  return (
    <section aria-labelledby={id}>
      <SectionHeading id={id} title={title} actionLabel={actionLabel} actionTo={actionTo} />

      {error && (
        <p
          role="alert"
          className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {error}
          {onRetry && (
            <>
              {' '}
              <button
                type="button"
                onClick={onRetry}
                className="font-semibold underline underline-offset-2"
              >
                Try again
              </button>
            </>
          )}
        </p>
      )}

      {showSkeleton ? (
        <div
          aria-busy="true"
          className="-mx-4 flex gap-3 overflow-hidden px-4 pb-1 sm:mx-0 sm:gap-4 sm:px-0"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className={CAROUSEL_ITEM}>
              <div className="aspect-square animate-pulse rounded-xl bg-slate-200" />
              <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="mt-1.5 h-3 w-1/2 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : showEmpty ? (
        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-6 text-center text-[13px] text-slate-500">
          {emptyMessage}
        </p>
      ) : (
        <MobileCarousel label={title}>
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} className={CAROUSEL_ITEM} />
          ))}
        </MobileCarousel>
      )}
    </section>
  )
}
