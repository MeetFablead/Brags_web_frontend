import { PageHeader } from '@/components/layout/PageHeader'
import { localBusinesses } from '@/data/homeContent'
import { Link } from 'react-router-dom'
import { FaLocationDot } from 'react-icons/fa6'

export function BusinessesPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Local businesses"
        subtitle={`${localBusinesses.length} businesses near your selected location`}
        crumbs={[{ label: 'Local businesses' }]}
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {localBusinesses.map((business) => (
          <Link
            key={business.id}
            to={`/business/${business.id}`}
            className="group hover:border-accent-400 flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-5 text-center transition hover:shadow-md"
          >
            <div className="ring-tile h-16 w-16 overflow-hidden rounded-full bg-slate-100 ring-2">
              <img
                src={business.logoUrl}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>

            <h2 className="group-hover:text-accent-600 text-[13px] font-bold text-slate-900">
              {business.name}
            </h2>
            <p className="text-[11px] text-slate-500">{business.categoryLabel}</p>

            <p className="flex items-center gap-1 text-[10px] text-slate-400">
              <FaLocationDot className="h-2.5 w-2.5" aria-hidden="true" />
              {business.location}
            </p>

            <span className="bg-tile text-navy-700 rounded-full px-2 py-0.5 text-[10px] font-semibold">
              {business.listingCount} listings
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
