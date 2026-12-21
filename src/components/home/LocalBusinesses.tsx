import { SectionHeading } from '@/components/home/SectionHeading'
import { localBusinesses } from '@/data/homeContent'
import { FaLocationDot } from 'react-icons/fa6'
import { Link } from 'react-router-dom'

export function LocalBusinesses() {
  return (
    <section aria-labelledby="local-businesses">
      <SectionHeading
        id="local-businesses"
        title="Local businesses"
        actionLabel="View all"
        actionTo="/businesses"
      />

      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-6">
        {localBusinesses.map((business) => (
          <Link
            key={business.id}
            to={`/business/${business.id}`}
            className="group hover:border-accent-400 flex w-40 shrink-0 flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-center transition hover:shadow-md sm:w-auto"
          >
            <div className="ring-tile h-14 w-14 overflow-hidden rounded-full bg-slate-100 ring-2">
              <img
                src={business.logoUrl}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>

            <div>
              <h3 className="group-hover:text-accent-600 text-[13px] font-bold text-slate-900">
                {business.name}
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500">{business.categoryLabel}</p>
            </div>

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
    </section>
  )
}
