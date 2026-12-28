import type { Brand } from '@/api/brands'
import { MobileCarousel } from '@/components/home/MobileCarousel'
import { SectionHeading } from '@/components/home/SectionHeading'
import { PLACEHOLDER_IMAGE } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import { selectHomepageContent } from '@/store/cmsSlice'
import { isBroadLocation, selectSelectedLocation } from '@/store/locationSlice'
import {
  loadBrands,
  selectBrands,
  selectBrandsError,
  selectBrandsStatus,
} from '@/store/brandsSlice'
import { useEffect } from 'react'
import { FaLocationDot } from 'react-icons/fa6'
import { Link } from 'react-router-dom'

/** How many businesses the row shows before "View all". */
const MAX_CARDS = 12

/**
 * Local businesses — the platform's brands.
 *
 * Read straight from `customer/brands`, never derived from the listings feed:
 * a brand with no published listings, or one that falls outside the feed's
 * first page, still belongs in this row.
 */
export function LocalBusinesses() {
  const dispatch = useAppDispatch()
  const brands = useAppSelector(selectBrands)
  const status = useAppSelector(selectBrandsStatus)
  const error = useAppSelector(selectBrandsError)
  const signedIn = useAppSelector(selectIsAuthenticated)
  const selectedLocation = useAppSelector(selectSelectedLocation)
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

  // See BusinessesPage: the route depends on whether there is a token.
  useEffect(() => {
    const promise = dispatch(loadBrands({ page: 1 }))
    return () => promise.abort()
  }, [dispatch, signedIn])

  const visible = brands.slice(0, MAX_CARDS)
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
            onClick={() => void dispatch(loadBrands({ page: 1 }))}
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
          {visible.map((brand: Brand) => (
            <Link
              key={brand.brand_id}
              to={`/business/${brand.brand_id}`}
              className="group hover:border-accent-400 flex h-[168px] w-38 shrink-0 flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-center transition hover:shadow-md sm:w-auto"
            >
              <div className="ring-tile h-13 w-13 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-2">
                <img
                  src={brand.avatar_url || PLACEHOLDER_IMAGE}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="w-full min-w-0">
                <h3 className="group-hover:text-accent-600 truncate text-[13px] font-bold text-slate-900">
                  {brand.store_name}
                </h3>
                {/* The bio is often empty; the line is dropped rather than
                    leaving a gap where a tagline would be. */}
                {brand.bio?.trim() && (
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">{brand.bio}</p>
                )}
              </div>

              <p className="flex items-center gap-1 text-[10.5px] text-slate-400">
                <FaLocationDot className="h-2.5 w-2.5" aria-hidden="true" />
                {selectedLocation}
              </p>

              <span className="bg-tile text-navy-800 mt-auto rounded-full px-2.5 py-[3px] text-[10px] font-semibold">
                {brand.video_count === 1 ? '1 listing' : `${brand.video_count ?? 0} listings`}
              </span>
            </Link>
          ))}
        </MobileCarousel>
      )}
    </section>
  )
}
