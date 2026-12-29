import { PageHeader } from '@/components/layout/PageHeader'
import { ConfirmDialog } from '@/components/modals/ConfirmDialog'
import { listingHref } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  clearPurchasedError,
  loadPurchasedItems,
  removePurchasedLine,
  selectPurchasedRemovingId,
  unmarkPurchased,
} from '@/store/purchasedSlice'
import type { Listing } from '@/types/catalogue'
import { Search } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaArrowUpRightFromSquare, FaClockRotateLeft, FaTrash } from 'react-icons/fa6'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function PurchasedItemsPage() {
  const items = useAppSelector((state) => state.purchased.items)
  const status = useAppSelector((state) => state.purchased.status)
  const error = useAppSelector((state) => state.purchased.error)
  const signedIn = useAppSelector((state) => state.auth.user !== null)
  const removingId = useAppSelector(selectPurchasedRemovingId)
  const dispatch = useAppDispatch()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'recent' | 'az' | 'za'>('recent')
  const [confirmDelete, setConfirmDelete] = useState<Listing | null>(null)

  /**
   * Deleting is permanent, so it goes through the API for a signed-in session
   * and the row only disappears once the server confirms. Guests, and fixture
   * listings whose ids are not numeric video ids, keep the local removal.
   */
  const deletePurchase = useCallback(
    (listing: Listing) => {
      const videoId = Number(listing.id)
      if (signedIn && Number.isInteger(videoId) && videoId > 0) {
        void dispatch(removePurchasedLine({ id: listing.id, videoId }))
        return
      }
      dispatch(unmarkPurchased(listing.id))
    },
    [dispatch, signedIn],
  )

  // Guests keep a local, persisted list; only a signed-in session has a
  // server-side history to pull.
  useEffect(() => {
    if (!signedIn) return
    const promise = dispatch(loadPurchasedItems())
    return () => promise.abort()
  }, [dispatch, signedIn])

  // The slice is persisted, so a stale status or error from a previous session
  // must not surface for a guest.
  const isLoading = signedIn && status === 'loading'
  const visibleError = signedIn ? error : null

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = q
      ? items.filter(
          ({ listing }) =>
            listing.title.toLowerCase().includes(q) ||
            listing.businessName.toLowerCase().includes(q),
        )
      : [...items]

    if (sort === 'az') list.sort((a, b) => a.listing.title.localeCompare(b.listing.title))
    if (sort === 'za') list.sort((a, b) => b.listing.title.localeCompare(a.listing.title))
    return list
  }, [items, query, sort])

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="My Purchases"
        subtitle={`${items.length} ${items.length === 1 ? 'item' : 'items'} you have marked as purchased`}
        crumbs={[{ label: 'Account', to: '/account' }, { label: 'My Purchases' }]}
      />

      {items.length > 0 && (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by item or business..."
              aria-label="Search purchases"
              className="focus:border-accent-500 h-10 w-full rounded-full border border-slate-300 bg-white pr-4 pl-9 text-[13px] outline-none"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'recent' | 'az' | 'za')}
            aria-label="Sort purchases"
            className="h-10 rounded-full border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 outline-none"
          >
            <option value="recent">Most recent</option>
            <option value="az">Name: A to Z</option>
            <option value="za">Name: Z to A</option>
          </select>
        </div>
      )}

      <p className="bg-tile text-navy-800 mb-4 rounded-lg px-4 py-2.5 text-[12px] font-medium">
        You mark these yourself. Brags does not confirm or verify purchases made on a
        business&rsquo;s website.
      </p>

      {visibleError !== null && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700"
        >
          <span className="flex-1">{visibleError}</span>
          <button
            type="button"
            onClick={() => void dispatch(loadPurchasedItems())}
            className="rounded-full border border-red-300 px-3 py-1.5 text-[12px] font-semibold transition hover:bg-red-100"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => dispatch(clearPurchasedError())}
            className="rounded-full px-3 py-1.5 text-[12px] font-semibold underline-offset-2 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {isLoading && items.length === 0 ? (
        <ul className="space-y-3">
          {Array.from({ length: 3 }, (_, index) => (
            <li
              key={index}
              className="flex animate-pulse items-center gap-4 rounded-xl border border-slate-200 bg-white p-3"
            >
              <div className="h-16 w-16 shrink-0 rounded-lg bg-slate-200 sm:h-20 sm:w-20" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-3.5 w-2/5 rounded bg-slate-200" />
                <div className="h-3 w-1/4 rounded bg-slate-200" />
                <div className="h-2.5 w-1/3 rounded bg-slate-100" />
              </div>
              <div className="h-9 w-28 shrink-0 rounded-full bg-slate-200" />
            </li>
          ))}
        </ul>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
          <span className="bg-tile text-accent-500 mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full">
            <FaClockRotateLeft className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="text-navy-800 text-base font-bold">No purchases recorded</h2>
          <p className="mt-1 text-[13px] text-slate-500">
            Use &ldquo;Mark as purchased&rdquo; in your Basket to keep a record here.
          </p>
          <Link
            to="/basket"
            className="bg-accent-500 hover:bg-accent-600 mt-4 inline-block rounded-full px-5 py-2.5 text-[13px] font-bold text-white transition"
          >
            Go to Basket
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredItems.map(({ listing, markedAt }) => (
            <li
              key={listing.id}
              className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-3"
            >
              <Link to={listingHref(listing)} className="shrink-0">
                <img
                  src={listing.imageUrl}
                  alt=""
                  className="h-16 w-16 rounded-lg bg-slate-100 object-cover sm:h-20 sm:w-20"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  to={listingHref(listing)}
                  className="hover:text-accent-600 text-[14px] font-bold text-slate-900"
                >
                  {listing.title}
                </Link>
                <p className="mt-0.5 text-[12px] text-slate-500">{listing.businessName}</p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Marked purchased {dateFormat.format(markedAt)}
                </p>
              </div>

              <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto">
                <button
                  type="button"
                  className="hover:border-accent-400 flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-[12px] font-semibold text-slate-700 transition"
                >
                  <FaArrowUpRightFromSquare className="h-3 w-3" aria-hidden="true" />
                  Buy again
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmDelete(listing)}
                  disabled={removingId === listing.id}
                  aria-label={`Delete ${listing.title} from your purchases`}
                  title="Delete purchase"
                  className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 text-slate-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                  <FaTrash className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) deletePurchase(confirmDelete)
        }}
        title="Delete purchase"
        message={
          confirmDelete
            ? `Remove "${confirmDelete.title}" from your purchases? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
      />
    </div>
  )
}
