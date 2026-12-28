import { PageHeader } from '@/components/layout/PageHeader'
import { PLACEHOLDER_IMAGE } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import { isBroadLocation, selectSelectedLocation } from '@/store/locationSlice'
import {
  loadBrands,
  selectBrands,
  selectBrandsError,
  selectBrandsHasMore,
  selectBrandsPage,
  selectBrandsStatus,
} from '@/store/brandsSlice'
import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaLocationDot, FaShop } from 'react-icons/fa6'

/**
 * View All for the home row. Pages through `customer/brands` on demand rather
 * than deriving businesses from the listings feed, so brands with no listings
 * still appear.
 */
export function BusinessesPage() {
  const dispatch = useAppDispatch()
  const brands = useAppSelector(selectBrands)
  const status = useAppSelector(selectBrandsStatus)
  const error = useAppSelector(selectBrandsError)
  const hasMore = useAppSelector(selectBrandsHasMore)
  const page = useAppSelector(selectBrandsPage)
  const signedIn = useAppSelector(selectIsAuthenticated)
  const selectedLocation = useAppSelector(selectSelectedLocation)
  const pageTitle = isBroadLocation(selectedLocation)
    ? 'Explore businesses'
    : 'Local businesses'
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
            b.store_name.toLowerCase().includes(q) || (b.bio ?? '').toLowerCase().includes(q),
        )
      : [...real]
    if (sort === 'az') list.sort((a, b) => a.store_name.localeCompare(b.store_name))
    if (sort === 'listings') list.sort((a, b) => (b.video_count ?? 0) - (a.video_count ?? 0))
    return list
  }, [brands, query, sort])

  // Keyed on `signedIn` because the thunk reads a different route either side
  // of sign-in: the public catalogue for a guest, `customer/brands` — the only
  // source of `is_followed` — once there is a token.
  useEffect(() => {
    const promise = dispatch(loadBrands({ page: 1 }))
    return () => promise.abort()
  }, [dispatch, signedIn])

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
            onClick={() => void dispatch(loadBrands({ page: Math.max(page, 1) }))}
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
            {filteredBrands.map((brand) => (
              <Link
                key={brand.brand_id}
                to={`/business/${brand.brand_id}`}
                className="group hover:border-accent-400 flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-5 text-center transition hover:shadow-md"
              >
                <div className="ring-tile h-16 w-16 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-2">
                  <img
                    src={brand.avatar_url || PLACEHOLDER_IMAGE}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>

                <h2 className="group-hover:text-accent-600 line-clamp-2 text-[13px] font-bold text-slate-900">
                  {brand.store_name}
                </h2>
                {brand.bio?.trim() && (
                  <p className="line-clamp-2 text-[11px] text-slate-500">{brand.bio}</p>
                )}

                <p className="flex items-center gap-1 text-[10px] text-slate-400">
                  <FaLocationDot className="h-2.5 w-2.5" aria-hidden="true" />
                  {selectedLocation}
                </p>

                <span className="mt-auto flex flex-wrap justify-center gap-1">
                  <span className="bg-tile text-navy-800 rounded-full px-2.5 py-[3px] text-[10px] font-semibold">
                    {brand.video_count === 1 ? '1 listing' : `${brand.video_count ?? 0} listings`}
                  </span>
                  {/* Hidden at zero: "0 followers" reads as a failing business. */}
                  {brand.follower_count > 0 && (
                    <span className="bg-tile text-navy-800 rounded-full px-2.5 py-[3px] text-[10px] font-semibold">
                      {brand.follower_count === 1
                        ? '1 follower'
                        : `${brand.follower_count} followers`}
                    </span>
                  )}
                </span>
              </Link>
            ))}
          </div>

          {hasMore && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                disabled={loading}
                onClick={() => void dispatch(loadBrands({ page: page + 1 }))}
                className="bg-navy-700 hover:bg-navy-800 rounded-full px-6 py-2.5 text-[13px] font-bold text-white transition disabled:opacity-60"
              >
                {loading ? 'Loading...' : 'Load more businesses'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
