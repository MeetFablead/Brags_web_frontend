import { ListingCard } from '@/components/catalogue/ListingCard'
import type { Listing } from '@/types/catalogue'

interface SearchResultsBlockProps {
  query: string
  listings: Listing[]
}

/**
 * Reproduces the supplied search-results mock-up: a tinted, bordered panel
 * headed `Search results – "<query>"` containing the result cards.
 */
export function SearchResultsBlock({ query, listings }: SearchResultsBlockProps) {
  return (
    <section
      aria-label={`Search results for ${query}`}
      className="bg-tile rounded-2xl border border-slate-200 p-4 sm:p-5"
    >
      <h2 className="mb-4 text-base font-bold text-slate-900 sm:text-lg">
        Search results &ndash; &ldquo;{query}&rdquo;
      </h2>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>
    </section>
  )
}
