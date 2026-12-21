import { ListingGrid } from '@/components/catalogue/ListingGrid'
import { PageHeader } from '@/components/layout/PageHeader'
import { categoryTiles, listingsFor } from '@/data/homeContent'
import { slugify } from '@/lib/slug'
import { cn } from '@/lib/cn'
import { Link, useParams, useSearchParams } from 'react-router-dom'

export function CategoryPage() {
  const { slug = '' } = useParams()
  const [searchParams] = useSearchParams()
  const activeSub = searchParams.get('sub')

  const category = categoryTiles.find((tile) => slugify(tile.name) === slug)

  if (!category) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-10">
        <PageHeader title="Category not found" crumbs={[{ label: 'Categories' }]} />
        <Link to="/" className="text-accent-600 text-[13px] font-semibold hover:underline">
          Back to homepage
        </Link>
      </div>
    )
  }

  const Icon = category.icon
  const listings = listingsFor(activeSub ? `${slug}-${activeSub}` : slug, 10)

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title={activeSub ?? category.name}
        subtitle={`${listings.length} results`}
        crumbs={
          activeSub
            ? [{ label: category.name, to: `/category/${slug}` }, { label: activeSub }]
            : [{ label: category.name }]
        }
      />

      <div className="mb-5 flex items-center gap-3">
        <span className="bg-tile grid h-10 w-10 place-items-center rounded-lg">
          <Icon className={cn('h-5 w-5', category.colour)} aria-hidden="true" />
        </span>

        <ul className="no-scrollbar flex min-w-0 gap-2 overflow-x-auto">
          <li>
            <Link
              to={`/category/${slug}`}
              className={cn(
                'block rounded-full px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap transition',
                !activeSub ? 'bg-navy-700 text-white' : 'bg-tile text-navy-800 hover:bg-tile-hover',
              )}
            >
              All
            </Link>
          </li>
          {category.subcategories.map((sub) => (
            <li key={sub}>
              <Link
                to={`/category/${slug}?sub=${encodeURIComponent(sub)}`}
                className={cn(
                  'block rounded-full px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap transition',
                  activeSub === sub
                    ? 'bg-navy-700 text-white'
                    : 'bg-tile text-navy-800 hover:bg-tile-hover',
                )}
              >
                {sub}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <ListingGrid listings={listings} />
    </div>
  )
}
