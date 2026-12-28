import type { Business } from '@/api/brands'
import { MobileCarousel } from '@/components/home/MobileCarousel'
import { SectionHeading } from '@/components/home/SectionHeading'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectHomepageContent } from '@/store/cmsSlice'
import { isBroadLocation, selectLocationQuery, selectSelectedLocation } from '@/store/locationSlice'
import {
  loadBusinesses,
  selectBusinesses,
  selectBusinessesError,
  selectBusinessesStatus,
} from '@/store/brandsSlice'
import { useEffect } from 'react'
import { FaLocationDot } from 'react-icons/fa6'
import { Link } from 'react-router-dom'

/** How many businesses the row shows before "View all". */
const MAX_CARDS = 12

/**
 * Local businesses.
 *
 * Reads `customer/businesses`, not `customer/brands` (spec §10.5): that route
 * carries the real `listing_count` and the trader's own contact details, and
 * never returns the system `Generic` bucket. Never derived from the listings
 * feed either — a business with no published listings, or one outside the
 * feed's first page, still belongs in this row.
 */
export function LocalBusinesses() {
  const dispatch = useAppDispatch()
  const businesses = useAppSelector(selectBusinesses)
  const status = useAppSelector(selectBusinessesStatus)
  const error = useAppSelector(selectBusinessesError)
  const selectedLocation = useAppSelector(selectSelectedLocation)
  const locationQuery = useAppSelector(selectLocationQuery)
  const locationKey = JSON.stringify(locationQuery)
  const cmsHeading =
    useAppSelector(selectHomepageContent)?.sections?.section_headings?.local_businesses
  const rawCmsTitle = cmsHeading?.title?.trim()
  const sectionTitle =
    rawCmsTitle && !/^local businesses$/i.test(rawCmsTitle)
      ? rawCmsTitle
      : isBroadLocation(selectedLocation)
        ? 'Explore businesses'
        : 'Local businesses'
  const actionLabel = cmsHeading?.link_label?.trim() || 'View all'
  const actionTo = cmsHeading?.link_url?.trim() || '/businesses'

  // Refetched on every location change: the row is filtered server-side.
  useEffect(() => {
    const promise = dispatch(loadBusinesses({ page: 1, ...JSON.parse(locationKey) }))
    return () => promise.abort()
  }, [dispatch, locationKey])

  const visible = businesses.slice(0, MAX_CARDS)
  const loading = status === 'loading' || status === 'idle'

  // An empty row or CMS visibility=false stands down the section.
  if (cmsHeading?.visible === false) return null
  if (!loading && !error && visible.length === 0) return null

  return (
    <section aria-labelledby="local-businesses">
      <SectionHeading
        id="local-businesses"
        title={sectionTitle}
        actionLabel={actionLabel}
        actionTo={actionTo}
      />

      {error && (
        <p
          role="alert"
          className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {error}{' '}
          <button
            type="button"
            onClick={() => void dispatch(loadBusinesses({ page: 1, ...locationQuery }))}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </p>
      )}

      {loading && visible.length === 0 ? (
        <div className="flex gap-3" aria-busy="true">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="h-[168px] w-38 shrink-0 animate-pulse rounded-xl bg-slate-100 sm:w-auto sm:flex-1"
            />
          ))}
        </div>
      ) : (
        <MobileCarousel label={sectionTitle}>
          {visible.map((business: Business) => {
            const logo = business.avatar?.trim() || business.logo_url?.trim()
            const count = business.listing_count ?? business.video_count ?? 0
            return (
              <Link
                key={business.seller_id || business.brand_id || business.id}
                /* The profile route resolves a seller; `brand_id` is only the
                   fallback for a record the API left without one (spec §10.5). */
                to={`/business/${business.seller_id || business.brand_id}`}
                className="group hover:border-accent-400 flex h-[168px] w-38 shrink-0 flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-center transition hover:shadow-md sm:w-auto"
              >
                <div className="ring-tile h-13 w-13 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-2">
                  {logo ? (
                    <img src={logo} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    /* No uploaded logo: the initial, not a grey square. */
                    <span className="bg-accent-soft text-accent-600 grid h-full w-full place-items-center text-[20px] font-extrabold">
                      {business.store_name?.trim().charAt(0).toUpperCase() || '?'}
                    </span>
                  )}
                </div>

                <div className="w-full min-w-0">
                  <h3 className="group-hover:text-accent-600 truncate text-[13px] font-bold text-slate-900">
                    {business.store_name}
                  </h3>
                  {/* The bio is often empty; the line is dropped rather than
                      leaving a gap where a tagline would be. */}
                  {business.bio?.trim() && (
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">{business.bio}</p>
                  )}
                </div>

                <p className="flex w-full items-center justify-center gap-1 text-[10.5px] text-slate-400">
                  <FaLocationDot className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                  {/* The business's own location, falling back to the chosen
                      scope only when the record carries none. */}
                  <span className="truncate">{business.location?.trim() || selectedLocation}</span>
                </p>

                <span className="bg-tile text-navy-800 mt-auto rounded-full px-2.5 py-[3px] text-[10px] font-semibold">
                  {count === 1 ? '1 listing' : `${count} listings`}
                </span>
              </Link>
            )
          })}
        </MobileCarousel>
      )}
    </section>
  )
}
