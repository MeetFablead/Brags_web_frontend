import { PageHeader } from '@/components/layout/PageHeader'
import { ConfirmDialog } from '@/components/modals/ConfirmDialog'
import { cn } from '@/lib/cn'
import { useAddToBasket } from '@/hooks/useAddToBasket'
import { useToggleWishlist } from '@/hooks/useToggleWishlist'
import { listingHref } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import { loadFollowedBrands, selectFollowedBrands, toggleFollowBrand } from '@/store/brandsSlice'
import { selectBasketItems } from '@/store/basketSlice'
import { removeSavedBusiness } from '@/store/savedBusinessesSlice'
import type { BusinessSummary } from '@/types/catalogue'
import {
  clearWishlistError,
  loadWishlist,
  repairWishlistItems,
  selectWishlistError,
  selectWishlistStatus,
} from '@/store/wishlistSlice'
import { ImageOff, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FaArrowUpRightFromSquare,
  FaBasketShopping,
  FaHeart,
  FaLocationDot,
  FaStore,
  FaTrash,
} from 'react-icons/fa6'

type ConfirmRemoval =
  | { type: 'item'; id: string; label: string }
  | { type: 'business'; id: string; label: string }
  | null

export function WishlistPage() {
  const saved = useAppSelector((state) => state.wishlist.items)
  const basket = useAppSelector(selectBasketItems)

  /*
   * An item sitting in the Basket is no longer something to come back to, so
   * it drops out of the Wishlist view. It stays in the stored Wishlist: taking
   * it out of the Basket should put it back where it was, and deleting it here
   * would make that impossible.
   */
  const items = useMemo(() => {
    const inBasket = new Set(basket.map((line) => line.listing.id))
    return saved.filter((listing) => !inBasket.has(listing.id))
  }, [saved, basket])
  const localBusinesses = useAppSelector((state) => state.savedBusinesses.items)
  const followedBrands = useAppSelector(selectFollowedBrands)
  const signedIn = useAppSelector((state) => state.auth.user !== null)
  const status = useAppSelector(selectWishlistStatus)
  const error = useAppSelector(selectWishlistError)
  const dispatch = useAppDispatch()

  const businesses = useMemo<BusinessSummary[]>(() => {
    if (!signedIn) return localBusinesses
    const merged = new Map<string, BusinessSummary>()
    for (const business of localBusinesses) merged.set(business.id, business)
    for (const brand of followedBrands) {
      const id = String(brand.brand_id)
      const existing = merged.get(id)
      merged.set(id, {
        id,
        name: brand.store_name || existing?.name || 'Business',
        categoryLabel:
          existing?.categoryLabel ||
          `${brand.follower_count} ${brand.follower_count === 1 ? 'follower' : 'followers'}`,
        /*
         * The brand's real location when we have one from the businesses
         * directory. `customer/brands/followed` returns no location field, so
         * the bio used to stand in for it — a sentence about the business
         * under a map pin, and different text from the same business on the
         * home directory. Blank is better than wrong; the row hides itself.
         */
        location: existing?.location?.trim() ?? '',
        logoUrl: brand.avatar_url || existing?.logoUrl || '',
        listingCount: brand.video_count ?? existing?.listingCount ?? 0,
      })
    }
    return Array.from(merged.values())
  }, [signedIn, localBusinesses, followedBrands])

  // The Wishlist is shared with Shnoup and held server-side. Guests keep a
  // local one — the endpoint needs a bearer token.
  useEffect(() => {
    if (!signedIn) return
    const wishlistPromise = dispatch(loadWishlist())
    const followedPromise = dispatch(loadFollowedBrands())
    return () => {
      wishlistPromise.abort()
      followedPromise.abort()
    }
  }, [dispatch, signedIn])

  // Rows restored from `localStorage` are not re-read by `loadWishlist` — and
  // for a guest nothing is read at all — so anything stored without its title
  // or image is repaired from the listing itself. A no-op when the stored rows
  // are fine, which is the normal case.
  useEffect(() => {
    // Not aborted on cleanup: under StrictMode's double-mount that would
    // cancel the repair and leave the broken rows on screen.
    void dispatch(repairWishlistItems())
    // Mount-only on purpose: this reads `items` through `getState`, so
    // depending on them would re-run the repair after it rewrote the list.
  }, [dispatch])

  // The slice is persisted, so a stale status or error could otherwise follow
  // the user into a signed-out session.
  const isLoading = signedIn && status === 'loading'
  const visibleError = signedIn ? error : null
  const { add, addingId } = useAddToBasket()
  const { remove: unsave, savingId } = useToggleWishlist()
  const [confirmRemoval, setConfirmRemoval] = useState<ConfirmRemoval>(null)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'recent' | 'az' | 'za'>('recent')

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = q
      ? items.filter(
          (i) => i.title.toLowerCase().includes(q) || i.businessName.toLowerCase().includes(q),
        )
      : [...items]
    if (sort === 'az') list.sort((a, b) => a.title.localeCompare(b.title))
    if (sort === 'za') list.sort((a, b) => b.title.localeCompare(a.title))
    return list
  }, [items, query, sort])

  const filteredBusinesses = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = q
      ? businesses.filter(
          (b) => b.name.toLowerCase().includes(q) || b.categoryLabel.toLowerCase().includes(q),
        )
      : [...businesses]
    if (sort === 'az') list.sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'za') list.sort((a, b) => b.name.localeCompare(a.name))
    return list
  }, [businesses, query, sort])

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Wishlist"
        subtitle={
          isLoading
            ? 'Syncing your Wishlist...'
            : `${items.length} saved ${items.length === 1 ? 'item' : 'items'} · ${
                businesses.length
              } saved ${businesses.length === 1 ? 'business' : 'businesses'}`
        }
        crumbs={[{ label: 'Wishlist' }]}
      />

      {visibleError && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {visibleError}{' '}
          <button
            type="button"
            onClick={() => void dispatch(loadWishlist())}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>{' '}
          <button
            type="button"
            onClick={() => dispatch(clearWishlistError())}
            className="font-semibold underline underline-offset-2"
          >
            Dismiss
          </button>
        </p>
      )}

      {(items.length > 0 || businesses.length > 0) && (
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
              placeholder="Search saved items or businesses..."
              aria-label="Search wishlist"
              className="focus:border-accent-500 h-10 w-full rounded-full border border-slate-300 bg-white pr-4 pl-9 text-[13px] outline-none"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'recent' | 'az' | 'za')}
            aria-label="Sort wishlist"
            className="h-10 rounded-full border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 outline-none"
          >
            <option value="recent">Most recent</option>
            <option value="az">Name: A to Z</option>
            <option value="za">Name: Z to A</option>
          </select>
        </div>
      )}

      <h2 className="text-navy-800 mb-3 text-[15px] font-extrabold">Saved items</h2>

      {isLoading && items.length === 0 ? (
        <ul aria-busy="true" className="space-y-3">
          {Array.from({ length: 3 }, (_, index) => (
            <li
              key={index}
              className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3"
            >
              <div className="h-16 w-16 shrink-0 animate-pulse rounded-lg bg-slate-200 sm:h-20 sm:w-20" />
              <div className="min-w-0 flex-1">
                <div className="h-3.5 w-1/3 animate-pulse rounded bg-slate-200" />
                <div className="mt-2 h-3 w-1/4 animate-pulse rounded bg-slate-100" />
              </div>
            </li>
          ))}
        </ul>
      ) : items.length === 0 ? (
        <EmptyWishlist />
      ) : (
        <ul className="space-y-3">
          {filteredItems.map((listing) => (
            <li
              key={listing.id}
              className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-3"
            >
              <Link
                to={listingHref(listing)}
                className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-20 sm:w-20"
              >
                {/* A saved item can have no usable still — the API sometimes
                    sends only the video file, which an <img> cannot decode and
                    renders as a black or broken box. Draw a neutral tile
                    instead, as the cards do. */}
                {listing.imageIsPlaceholder ? (
                  <span className="flex h-full w-full items-center justify-center text-slate-400">
                    <ImageOff className="h-5 w-5" aria-hidden="true" />
                  </span>
                ) : (
                  <img src={listing.imageUrl} alt="" className="h-full w-full object-cover" />
                )}
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  to={listingHref(listing)}
                  className="hover:text-accent-600 text-[14px] font-bold text-slate-900"
                >
                  {listing.title}
                </Link>
                <p className="mt-0.5 text-[12px] text-slate-500">{listing.businessName}</p>
              </div>

              <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto">
                {listing.cta === 'shop' && (
                  <button
                    type="button"
                    disabled={addingId === listing.id}
                    aria-busy={addingId === listing.id}
                    onClick={() => {
                      // Only drop it from the Wishlist once the Basket took it.
                      if (add(listing)) unsave(listing)
                    }}
                    className="bg-basket hover:bg-basket-hover flex items-center gap-2 rounded-full px-4 py-2 text-[12px] font-bold text-slate-900 transition disabled:cursor-default disabled:opacity-70"
                  >
                    <FaBasketShopping className="h-3 w-3" aria-hidden="true" />
                    {addingId === listing.id ? 'Moving...' : 'Move to Basket'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setConfirmRemoval({ type: 'item', id: listing.id, label: listing.title })
                  }
                  aria-label={`Remove ${listing.title} from Wishlist`}
                  aria-busy={savingId === listing.id}
                  disabled={savingId === listing.id}
                  className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 text-slate-500 transition hover:border-red-300 hover:text-red-500 disabled:cursor-default disabled:opacity-50"
                >
                  <FaTrash
                    className={cn('h-3 w-3', savingId === listing.id && 'animate-pulse')}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Saved businesses */}
      <h2 className="text-navy-800 mt-8 mb-3 text-[15px] font-extrabold">Saved businesses</h2>

      {businesses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
          <span className="bg-tile text-accent-500 mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full">
            <FaStore className="h-4 w-4" aria-hidden="true" />
          </span>
          <h3 className="text-navy-800 text-[14px] font-bold">No saved businesses yet</h3>
          <p className="mt-1 text-[13px] text-slate-500">
            Use &ldquo;Follow&rdquo; on any business profile to keep it here.
          </p>
          <Link
            to="/businesses"
            className="hover:border-accent-400 mt-4 inline-block rounded-full border border-slate-300 bg-white px-5 py-2 text-[12px] font-semibold text-slate-700 transition"
          >
            Browse local businesses
          </Link>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBusinesses.map((business) => (
            <li
              key={business.id}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
            >
              <Link to={`/business/${business.id}`} className="shrink-0">
                {business.logoUrl ? (
                  <img
                    src={business.logoUrl}
                    alt=""
                    className="ring-tile h-12 w-12 rounded-full bg-slate-100 object-cover ring-2"
                  />
                ) : (
                  <span className="ring-tile bg-tile text-accent-600 grid h-12 w-12 place-items-center rounded-full text-sm font-bold ring-2">
                    {business.name.slice(0, 1).toUpperCase()}
                  </span>
                )}
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  to={`/business/${business.id}`}
                  className="hover:text-accent-600 block truncate text-[13px] font-bold text-slate-900"
                >
                  {business.name}
                </Link>
                <p className="mt-0.5 truncate text-[11px] text-slate-500">
                  {business.categoryLabel}
                </p>
                {business.location && (
                  <p className="mt-0.5 flex items-center gap-1 text-[10px] text-slate-400">
                    <FaLocationDot className="h-2.5 w-2.5" aria-hidden="true" />
                    {business.location}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 flex-col gap-1.5">
                <Link
                  to={`/business/${business.id}`}
                  aria-label={`View ${business.name}'s profile`}
                  className="hover:border-accent-400 grid h-8 w-8 place-items-center rounded-full border border-slate-300 text-slate-500 transition"
                >
                  <FaArrowUpRightFromSquare className="h-3 w-3" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmRemoval({ type: 'business', id: business.id, label: business.name })
                  }
                  aria-label={`Remove ${business.name} from saved businesses`}
                  className="grid h-8 w-8 place-items-center rounded-full border border-slate-300 text-slate-500 transition hover:border-red-300 hover:text-red-500"
                >
                  <FaTrash className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={confirmRemoval !== null}
        onClose={() => setConfirmRemoval(null)}
        onConfirm={() => {
          if (confirmRemoval?.type === 'item') {
            const entry = items.find((i) => i.id === confirmRemoval.id)
            if (entry) unsave(entry)
          } else if (confirmRemoval?.type === 'business') {
            dispatch(removeSavedBusiness(confirmRemoval.id))
            if (signedIn) {
              void dispatch(
                toggleFollowBrand({
                  brandId: confirmRemoval.id,
                  currentlyFollowed: true,
                }),
              )
            }
          }
        }}
        title={
          confirmRemoval?.type === 'business' ? 'Remove saved business?' : 'Remove saved item?'
        }
        message={
          confirmRemoval?.type === 'business'
            ? `Are you sure you want to remove "${confirmRemoval.label}" from your saved businesses?`
            : `Are you sure you want to remove "${confirmRemoval?.label ?? ''}" from your Wishlist?`
        }
        confirmLabel="Remove"
      />
    </div>
  )
}

function EmptyWishlist() {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
      <span className="bg-tile text-accent-500 mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full">
        <FaHeart className="h-5 w-5" aria-hidden="true" />
      </span>
      <h2 className="text-navy-800 text-base font-bold">Your Wishlist is empty</h2>
      <p className="mt-1 text-[13px] text-slate-500">
        Tap the heart on any listing to save it here.
      </p>
      <Link
        to="/"
        className="bg-accent-500 hover:bg-accent-600 mt-4 inline-block rounded-full px-5 py-2.5 text-[13px] font-bold text-white transition"
      >
        Start discovering
      </Link>
    </div>
  )
}
