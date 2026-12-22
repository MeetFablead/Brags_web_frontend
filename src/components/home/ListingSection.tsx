

import { ListingCard } from '@/components/catalogue/ListingCard'
import { MobileCarousel } from '@/components/home/MobileCarousel'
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

      <MobileCarousel label={title}>
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} className="w-40 shrink-0 sm:w-auto" />
        ))}
      </MobileCarousel>
    </section>
  )
}
