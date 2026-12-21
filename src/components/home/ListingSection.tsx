import { ListingCard } from '@/components/catalogue/ListingCard'
import { SectionHeading } from '@/components/home/SectionHeading'
import type { Listing } from '@/types/catalogue'

interface ListingSectionProps {
  id: string
  title: string
  listings: Listing[]
  actionLabel?: string
  actionTo?: string
}

/** Six-up listing grid; scrolls horizontally on narrow screens. */
export function ListingSection({
  id,
  title,
  listings,
  actionLabel,
  actionTo,
}: ListingSectionProps) {
  return (
    <section aria-labelledby={id}>
      <SectionHeading id={id} title={title} actionLabel={actionLabel} actionTo={actionTo} />

      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-6">
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} className="w-40 shrink-0 sm:w-auto" />
        ))}
      </div>
    </section>
  )
}
