import type { Business } from '@/api/brands'
import { PageHeader } from '@/components/layout/PageHeader'
import { useAppDispatch, useAppSelector } from '@/store'
import { isBroadLocation, selectLocationQuery, selectSelectedLocation } from '@/store/locationSlice'
import {
  loadBusinesses,
  selectBusinesses,
  selectBusinessesError,
  selectBusinessesStatus,
} from '@/store/brandsSlice'
import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaLocationDot, FaShop } from 'react-icons/fa6'

/**
 * View All for the home row.
 *
 * Reads `customer/businesses` (spec §10.5), which carries the real
 * `listing_count` and each trader's own location, and never the system
 * `Generic` bucket. Not derived from the listings feed, so a business with no
 * published listings still appears.
 */
const PER_PAGE = 60

/** `listing_count` is the current field; `video_count` is the older name. */
function listingCount(business: Business): number {
  return business.listing_count ?? business.video_count ?? 0
}
export function BusinessesPage() {
  const dispatch = useAppDispatch()
  const brands = useAppSelector(selectBusinesses)
  const status = useAppSelector(selectBusinessesStatus)
  const error = useAppSelector(selectBusinessesError)
  const selectedLocation = useAppSelector(selectSelectedLocation)
  const locationQuery = useAppSelector(selectLocationQuery)
  const locationKey = JSON.stringify(locationQuery)
  const pageTitle = isBroadLocation(selectedLocation) ? 'Explore businesses' : 'Local businesses'
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'featured' | 'az' | 'listings'>('featured')

  const filteredBrands = useMemo(() => {
    const q = query.trim().toLowerCase()
    // `customer/brands` now hides the system `Generic` brand, but the public
    // route a guest reads does not promise to; it is a catch-all bucket, not a
    // business anyone can visit, so it is dropped here either way.
    const real = brands.filter((b) => !b.is_system_generic)
    const list = q
      ? real.filter(
          (b) =>
            b.store_name.toLowerCase().includes(q) ||
            (b.bio ?? '').toLowerCase().includes(q) ||
            (b.location ?? '').toLowerCase().includes(q),
        )
      : [...real]
    if (sort === 'az') list.sort((a, b) => a.store_name.localeCompare(b.store_name))
    if (sort === 'listings') {
      list.sort((a, b) => listingCount(b) - listingCount(a))
    }
    return list
  }, [brands, query, sort])

  // Refetched on every location change: the list is filtered server-side.
  useEffect(() => {
    const promise = dispatch(
      loadBusinesses({ page: 1, per_page: PER_PAGE, ...JSON.parse(locationKey) }),
    )
    return () => promise.abort()
  }, [dispatch, locationKey])

  const loading = status === 'idle' || status === 'loading'
  const initialLoading = loading && brands.length === 0

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title={pageTitle}
        subtitle={
          initialLoading
            ? 'Loading businesses...'
            : `${brands.length} ${brands.length === 1 ? 'business' : 'businesses'} publishing on Brags`
        }
        crumbs={[{ label: pageTitle }]}
      />

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {error}{' '}
          <button
            type="button"
            onClick={() =>
              void dispatch(loadBusinesses({ page: 1, per_page: PER_PAGE, ...locationQuery }))
            }
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </p>
      )}

      {initialLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5" aria-busy="true">
          {Array.from({ length: 10 }, (_, index) => (
            <div key={index} className="h-[188px] animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : brands.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
          <span className="bg-tile text-accent-500 mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full">
            <FaShop className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="text-navy-800 text-base font-bold">No businesses to show yet</h2>
          <p className="mt-1 text-[13px] text-slate-500">
            As businesses join Brags they will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search businesses..."
                aria-label="Search businesses"
                className="focus:border-accent-500 h-10 w-full rounded-full border border-slate-300 bg-white pr-4 pl-9 text-[13px] outline-none"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as 'featured' | 'az' | 'listings')}
              aria-label="Sort businesses"
              className="h-10 rounded-full border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="az">Name: A to Z</option>
              <option value="listings">Most listings</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {filteredBrands.map((business) => {
              const logo = business.avatar?.trim() || business.logo_url?.trim()
              const count = listingCount(business)
              const followers = business.follower_count ?? business.followers ?? 0
              return (
                <Link
                  key={business.seller_id || business.brand_id || business.id}
                  to={`/business/${business.seller_id || business.brand_id}`}
                  className="group hover:border-accent-400 flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-5 text-center transition hover:shadow-md"
                >
                  <div className="ring-tile h-16 w-16 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-2">
                    {logo ? (
                      <img
                        src={logo}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="bg-accent-soft text-accent-600 grid h-full w-full place-items-center text-[24px] font-extrabold">
                        {business.store_name?.trim().charAt(0).toUpperCase() || '?'}
                      </span>
                    )}
                  </div>

                  <h2 className="group-hover:text-accent-600 line-clamp-2 text-[13px] font-bold text-slate-900">
                    {business.store_name}
                  </h2>
                  {business.bio?.trim() && (
                    <p className="line-clamp-2 text-[11px] text-slate-500">{business.bio}</p>
                  )}

                  <p className="flex w-full items-center justify-center gap-1 text-[10px] text-slate-400">
                    <FaLocationDot className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {business.location?.trim() || selectedLocation}
                    </span>
                  </p>

                  <span className="mt-auto flex flex-wrap justify-center gap-1">
                    <span className="bg-tile text-navy-800 rounded-full px-2.5 py-[3px] text-[10px] font-semibold">
                      {count === 1 ? '1 listing' : `${count} listings`}
                    </span>
                    {/* Hidden at zero: "0 followers" reads as a failing business. */}
                    {followers > 0 && (
                      <span className="bg-tile text-navy-800 rounded-full px-2.5 py-[3px] text-[10px] font-semibold">
                        {followers === 1 ? '1 follower' : `${followers} followers`}
                      </span>
                    )}
                  </span>
                </Link>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
