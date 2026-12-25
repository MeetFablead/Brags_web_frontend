import { BasketCountdown } from '@/components/catalogue/BasketCountdown'
import { ItemCoupons } from '@/components/catalogue/ItemCoupons'
import { loadCoupons } from '@/store/couponsSlice'
import { PageHeader } from '@/components/layout/PageHeader'
import { ConfirmDialog } from '@/components/modals/ConfirmDialog'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  clearBasketError,
  clearMergeSummary,
  loadBasket,
  removeBasketCopy,
  removeBasketLine,
  removeCopyLocal,
  removeFromBasket,
  selectBasketError,
  selectBasketMergeSummary,
  selectBasketMerging,
  selectBasketRemovingId,
  selectBasketStatus,
  type BasketEntry,
} from '@/store/basketSlice'
import { useToggleWishlist } from '@/hooks/useToggleWishlist'
import {
  clearPurchasedError,
  clearPurchasedMessage,
  markPurchased,
  markPurchasedLine,
  selectPurchasedError,
  selectPurchasedMarkingId,
  selectPurchasedMessage,
} from '@/store/purchasedSlice'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FaArrowUpRightFromSquare,
  FaBasketShopping,
  FaCheck,
  FaClock,
  FaHeart,
  FaSpinner,
  FaTrash,
} from 'react-icons/fa6'

type ConfirmAction =
  { type: 'remove'; id: string; copy: number; title: string } | { type: 'clear' } | null

export function BasketPage() {
  const items = useAppSelector((state) => state.basket.items)
  const signedIn = useAppSelector((state) => state.auth.user !== null)
  const status = useAppSelector(selectBasketStatus)
  const error = useAppSelector(selectBasketError)
  const removingId = useAppSelector(selectBasketRemovingId)
  const merging = useAppSelector(selectBasketMerging)
  const mergeSummary = useAppSelector(selectBasketMergeSummary)
  const markingId = useAppSelector(selectPurchasedMarkingId)
  const purchasedError = useAppSelector(selectPurchasedError)
  const purchasedMessage = useAppSelector(selectPurchasedMessage)
  const dispatch = useAppDispatch()
  const { toggle: toggleSaved } = useToggleWishlist()
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null)

  // The Basket is shared with Shnoup, so the server copy is authoritative for
  // totals. Guests have no server Basket — the endpoint needs a bearer token.
  useEffect(() => {
    if (!signedIn) return
    const promise = dispatch(loadBasket())
    return () => promise.abort()
  }, [dispatch, signedIn])

  // Codes are fetched once for the page and filtered per item, rather than
  // each row fetching its own.
  useEffect(() => {
    if (!signedIn) return
    const promise = dispatch(loadCoupons())
    return () => promise.abort()
  }, [dispatch, signedIn])

  // The slice is persisted, so a stale status or error could otherwise follow
  // the user into a signed-out session.
  const isLoading = signedIn && (status === 'loading' || merging)
  const visibleError = signedIn ? error : null

  /**
   * Removes one line. A signed-in user's Basket is held server-side, so the
   * delete goes to the API and the local entry is dropped only once it is
   * confirmed. Guests, and the static fixture listings whose ids are not
   * numeric video ids, are removed locally.
   */
  const removeItem = useCallback(
    (id: string) => {
      const videoId = Number(id)
      if (signedIn && Number.isInteger(videoId) && videoId > 0) {
        void dispatch(removeBasketLine({ id, videoId }))
        return
      }
      dispatch(removeFromBasket(id))
    },
    [dispatch, signedIn],
  )

  /**
   * Removes one copy. Each copy is its own row, so the trash button takes away
   * that row alone; the whole line goes only when it was the last copy.
   */
  const removeCopy = useCallback(
    (entry: BasketEntry, copy: number) => {
      const { listing, quantity } = entry
      if (quantity <= 1) {
        removeItem(listing.id)
        return
      }

      const videoId = Number(listing.id)
      if (signedIn && Number.isInteger(videoId) && videoId > 0) {
        void dispatch(removeBasketCopy({ listing, videoId, quantity: quantity - 1, copy }))
        return
      }
      dispatch(removeCopyLocal({ id: listing.id, copy }))
    },
    [dispatch, removeItem, signedIn],
  )

  /**
   * "I Purchased This" moves the line into My SHNOUPs.
   *
   * For a signed-in user the server performs the move, so no Basket delete is
   * sent — the thunk reloads the Basket, which is what drops the row. Guests
   * and fixture listings keep the local mark-and-remove.
   */
  const purchase = useCallback(
    (listing: BasketEntry['listing']) => {
      const videoId = Number(listing.id)
      if (signedIn && Number.isInteger(videoId) && videoId > 0) {
        void dispatch(markPurchasedLine({ id: listing.id, videoId, listing }))
        return
      }
      dispatch(markPurchased(listing))
      removeItem(listing.id)
    },
    [dispatch, signedIn, removeItem],
  )

  /**
   * One row per copy: the API holds a single line per listing with a count, but
   * each "Add to Basket" is shown as its own item rather than as a quantity.
   */
  const rows = useMemo(
    () =>
      items.flatMap((entry) =>
        Array.from({ length: Math.max(1, entry.quantity) }, (_, copy) => ({
          entry,
          copy,
          // Each copy is timed from when it was added, so a second copy keeps
          // its full hour even when the first is nearly out.
          window: entry.copies?.[copy] ?? { addedAt: entry.addedAt, expiresAt: entry.expiresAt },
        })),
      ),
    [items],
  )

  /**
   * When a copy's 60 minutes run out it leaves the Basket. The listing goes to
   * the Wishlist as promised, but only as the last copy of it goes, so the
   * toggle is not run twice for the same listing.
   */
  const expire = useCallback(
    (entry: BasketEntry, copy: number) => () => {
      if (entry.quantity <= 1) toggleSaved(entry.listing)
      removeCopy(entry, copy)
    },
    [removeCopy, toggleSaved],
  )

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Basket"
        subtitle={
          merging
            ? 'Merging your Basket...'
            : isLoading
              ? 'Syncing your Basket...'
              : `${rows.length} ${rows.length === 1 ? 'item' : 'items'}`
        }
        crumbs={[{ label: 'Basket' }]}
      />

      {signedIn && mergeSummary && mergeSummary.merged + mergeSummary.movedToWishlist > 0 && (
        <p
          role="status"
          className="bg-tile text-navy-800 mb-4 flex flex-wrap items-center gap-2 rounded-lg px-4 py-2.5 text-[12px] font-medium"
        >
          <FaCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
          {mergeSummary.merged > 0 && (
            <span>
              {mergeSummary.merged} {mergeSummary.merged === 1 ? 'item' : 'items'} from your guest
              Basket {mergeSummary.merged === 1 ? 'was' : 'were'} added to your account.
            </span>
          )}
          {mergeSummary.movedToWishlist > 0 && (
            <span>
              {mergeSummary.movedToWishlist} {mergeSummary.movedToWishlist === 1 ? 'item' : 'items'}{' '}
              had expired and {mergeSummary.movedToWishlist === 1 ? 'was' : 'were'} moved to your{' '}
              <Link to="/wishlist" className="font-bold underline underline-offset-2">
                Wishlist
              </Link>
              .
            </span>
          )}
          <button
            type="button"
            onClick={() => dispatch(clearMergeSummary())}
            className="ml-auto shrink-0 font-semibold underline underline-offset-2"
          >
            Dismiss
          </button>
        </p>
      )}

      {visibleError && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {visibleError}{' '}
          <button
            type="button"
            onClick={() => void dispatch(loadBasket())}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>{' '}
          <button
            type="button"
            onClick={() => dispatch(clearBasketError())}
            className="font-semibold underline underline-offset-2"
          >
            Dismiss
          </button>
        </p>
      )}

      {signedIn && purchasedError && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {purchasedError}{' '}
          <button
            type="button"
            onClick={() => dispatch(clearPurchasedError())}
            className="font-semibold underline underline-offset-2"
          >
            Dismiss
          </button>
        </p>
      )}

      {signedIn && purchasedMessage && (
        <p
          role="status"
          className="bg-tile text-navy-800 mb-4 rounded-lg px-3 py-2 text-[12px] font-medium"
        >
          {purchasedMessage}{' '}
          <Link to="/purchased" className="font-semibold underline underline-offset-2">
            View My SHNOUPs
          </Link>{' '}
          <button
            type="button"
            onClick={() => dispatch(clearPurchasedMessage())}
            className="font-semibold underline underline-offset-2"
          >
            Dismiss
          </button>
        </p>
      )}

      {items.length === 0 ? (
        <EmptyBasket />
      ) : (
        <>
          <p className="bg-tile text-navy-800 mb-4 flex items-center gap-2 rounded-lg px-4 py-2.5 text-[12px] font-medium">
            <FaClock className="h-3 w-3 shrink-0" aria-hidden="true" />
            Items stay in your Basket for 60 minutes, then move to your Wishlist automatically.
          </p>

          <ul className="space-y-3">
            {rows.map(({ entry, copy, window }) => {
              const { listing } = entry
              return (
                <li
                  key={`${listing.id}-${copy}`}
                  className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-3"
                >
                  <Link to={`/listing/${listing.id}`} className="shrink-0">
                    <img
                      src={listing.imageUrl}
                      alt=""
                      className="h-16 w-16 rounded-lg bg-slate-100 object-cover sm:h-20 sm:w-20"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/listing/${listing.id}`}
                      className="hover:text-accent-600 text-[14px] font-bold text-slate-900"
                    >
                      {listing.title}
                    </Link>
                    <p className="mt-0.5 text-[12px] text-slate-500">{listing.businessName}</p>
                    {listing.price !== undefined && (
                      <p className="mt-1 text-[14px] font-extrabold text-slate-900">
                        {new Intl.NumberFormat('en-GB', {
                          style: 'currency',
                          currency: listing.currency,
                        }).format(listing.price)}
                      </p>
                    )}
                    <BasketCountdown
                      addedAt={window.addedAt}
                      expiresAt={window.expiresAt}
                      onExpire={expire(entry, copy)}
                    />
                    <ItemCoupons listingId={listing.id} shnouponCode={listing.shnouponCode} />
                  </div>

                  <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto">
                    <a
                      href="https://example.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-website hover:bg-website-hover text-navy-900 flex items-center gap-2 rounded-full px-4 py-2 text-[12px] font-bold transition"
                    >
                      <FaArrowUpRightFromSquare className="h-3 w-3" aria-hidden="true" />
                      View &amp; Buy
                    </a>

                    <button
                      type="button"
                      onClick={() => purchase(listing)}
                      disabled={markingId === listing.id}
                      aria-busy={markingId === listing.id}
                      className="hover:border-accent-400 flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-[12px] font-semibold text-slate-700 transition disabled:opacity-60"
                    >
                      {markingId === listing.id ? (
                        <FaSpinner className="h-3 w-3 animate-spin" aria-hidden="true" />
                      ) : (
                        <FaCheck className="h-3 w-3" aria-hidden="true" />
                      )}
                      {markingId === listing.id ? 'Moving...' : 'I Purchased This'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        toggleSaved(listing)
                        removeItem(listing.id)
                      }}
                      aria-label={`Save ${listing.title} to Wishlist`}
                      className="hover:border-accent-400 grid h-9 w-9 place-items-center rounded-full border border-slate-300 text-slate-500 transition"
                    >
                      <FaHeart className="h-3 w-3" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      disabled={removingId === listing.id}
                      onClick={() =>
                        setConfirmAction({
                          type: 'remove',
                          id: listing.id,
                          copy,
                          title: listing.title,
                        })
                      }
                      aria-label={`Remove ${listing.title} from Basket`}
                      aria-busy={removingId === listing.id}
                      className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 text-slate-500 transition hover:border-red-300 hover:text-red-500 disabled:cursor-default disabled:opacity-50"
                    >
                      {removingId === listing.id ? (
                        <FaSpinner className="h-3 w-3 animate-spin" aria-hidden="true" />
                      ) : (
                        <FaTrash className="h-3 w-3" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="mt-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] text-slate-600">
              Brags does not process payments. Each item is bought on the business&rsquo;s own
              website.
            </p>
            <button
              type="button"
              onClick={() => setConfirmAction({ type: 'clear' })}
              className="shrink-0 rounded-full border border-slate-300 bg-white px-5 py-2 text-[12px] font-semibold text-slate-700 transition hover:border-red-300 hover:text-red-500"
            >
              Empty Basket
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={confirmAction !== null}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction?.type === 'remove') {
            const entry = items.find((item) => item.listing.id === confirmAction.id)
            if (entry) removeCopy(entry, confirmAction.copy)
          } else if (confirmAction?.type === 'clear') {
            // No bulk-delete endpoint yet, so each line is removed in turn.
            items.forEach((entry) => removeItem(entry.listing.id))
          }
        }}
        title={confirmAction?.type === 'clear' ? 'Empty Basket?' : 'Remove item?'}
        message={
          confirmAction?.type === 'clear'
            ? 'Are you sure you want to remove all items from your Basket?'
            : `Are you sure you want to remove "${confirmAction?.title ?? ''}" from your Basket?`
        }
        confirmLabel={confirmAction?.type === 'clear' ? 'Empty Basket' : 'Remove'}
      />
    </div>
  )
}

function EmptyBasket() {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
      <span className="bg-tile text-accent-500 mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full">
        <FaBasketShopping className="h-5 w-5" aria-hidden="true" />
      </span>
      <h2 className="text-navy-800 text-base font-bold">Your Basket is empty</h2>
      <p className="mt-1 text-[13px] text-slate-500">
        Add items from any listing to collect them here.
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
