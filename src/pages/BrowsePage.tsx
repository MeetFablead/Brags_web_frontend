import { ListingGrid } from '@/components/catalogue/ListingGrid'
import { PageHeader } from '@/components/layout/PageHeader'
import { listingsFor } from '@/data/homeContent'
import { useParams } from 'react-router-dom'

const TITLES: Record<string, { title: string; subtitle: string }> = {
  products: { title: 'Products', subtitle: 'Physical products from registered businesses' },
  services: { title: 'Services', subtitle: 'Trades, professional and local services' },
  experiences: { title: 'Experiences', subtitle: 'Days out, classes, events and activities' },
  featured: { title: 'Featured discoveries', subtitle: 'Hand-picked by the Brags team' },
  'recently-viewed': { title: 'Recently viewed', subtitle: 'Everything you have looked at lately' },
}

export function BrowsePage() {
  const { type = 'products' } = useParams()
  const meta = TITLES[type] ?? { title: 'Browse', subtitle: 'Discover registered businesses' }
  const listings = listingsFor(type, 15)

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title={meta.title}
        subtitle={`${meta.subtitle} · ${listings.length} results`}
        crumbs={[{ label: meta.title }]}
      />
      <ListingGrid listings={listings} />
    </div>
  )
}
