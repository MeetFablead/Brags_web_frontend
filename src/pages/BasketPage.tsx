import { BasketCountdown } from '@/components/catalogue/BasketCountdown'
import { QuantityStepper } from '@/components/catalogue/QuantityStepper'
import { PageHeader } from '@/components/layout/PageHeader'
import { ConfirmDialog } from '@/components/modals/ConfirmDialog'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  clearBasketError,
  loadBasket,
  removeBasketLine,
  removeFromBasket,
  selectBasketCartId,
  selectBasketCouponApplied,
  selectBasketError,
  selectBasketRemovingId,
  selectBasketStatus,
  selectBasketTotals,
  setQuantity,
} from '@/store/basketSlice'
import { markPurchased } from '@/store/purchasedSlice'
import { toggleWishlist } from '@/store/wishlistSlice'
import { useCallback, useEffect, useState } from 'react'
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

type ConfirmAction = { type: 'remove'; id: string; title: string } | { type: 'clear' } | null

export function BasketPage() {
  const items = useAppSelector((state) => state.basket.items)
  const signedIn = useAppSelector((state) => state.auth.user !== null)
  const totals = useAppSelector(selectBasketTotals)
  const cartId = useAppSelector(selectBasketCartId)
  const couponApplied = useAppSelector(selectBasketCouponApplied)
  const status = useAppSelector(selectBasketStatus)
  const error = useAppSelector(selectBasketError)
  const removingId = useAppSelector(selectBasketRemovingId)
  const dispatch = useAppDispatch()
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null)

  // The Basket is shared with Shnoup, so the server copy is authoritative for
  // totals. Guests have no server Basket — the endpoint needs a bearer token.
  useEffect(() => {
    if (!signedIn) return
    const promise = dispatch(loadBasket())
    return () => promise.abort()
  }, [dispatch, signedIn])

  // The slice is persisted, so a stale status or error could otherwise follow
  // the user into a signed-out session.
  const isLoading = signedIn && status === 'loading'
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

  /** When the 60 minutes run out the item moves to the Wishlist, as promised. */
  const expire = useCallback(
    (id: string) => () => {
      const entry = items.find((item) => item.listing.id === id)
      if (!entry) return
      dispatch(toggleWishlist(entry.listing))
      removeItem(id)
    },
    [dispatch, items, removeItem],
  )

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Basket"
        subtitle={
          isLoading
            ? 'Syncing your Basket...'
            : `${items.length} ${items.length === 1 ? 'item' : 'items'}`
        }
        crumbs={[{ label: 'Basket' }]}
      />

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

      {items.length === 0 ? (
        <EmptyBasket />
      ) : (
        <>
          <p className="bg-tile text-navy-800 mb-4 flex items-center gap-2 rounded-lg px-4 py-2.5 text-[12px] font-medium">
            <FaClock className="h-3 w-3 shrink-0" aria-hidden="true" />
            Items stay in your Basket for 60 minutes, then move to your Wishlist automatically.
          </p>

          <ul className="space-y-3">
            {items.map(({ listing, quantity, addedAt }) => (
              <li
                key={listing.id}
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
                  <BasketCountdown addedAt={addedAt} onExpire={expire(listing.id)} />
                </div>

                <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto">
                  <QuantityStepper
                    size="sm"
                    value={quantity}
                    label={`Quantity for ${listing.title}`}
                    onChange={(next) => dispatch(setQuantity({ id: listing.id, quantity: next }))}
                  />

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
                    onClick={() => {
                      dispatch(markPurchased(listing))
                      removeItem(listing.id)
                    }}
                    className="hover:border-accent-400 flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-[12px] font-semibold text-slate-700 transition"
                  >
                    <FaCheck className="h-3 w-3" aria-hidden="true" />
                    I Purchased This
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      dispatch(toggleWishlist(listing))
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
                      setConfirmAction({ type: 'remove', id: listing.id, title: listing.title })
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
            ))}
          </ul>

          {signedIn && totals && (
            <section
              aria-label="Basket summary"
              className="mt-5 rounded-xl border border-slate-200 bg-white p-4"
            >
              <h2 className="text-navy-800 mb-3 text-[14px] font-extrabold">Summary</h2>

              <dl className="space-y-1.5 text-[13px]">
                <SummaryRow label="Subtotal" value={totals.subtotal} />
                {totals.vatAmount !== '0.00' && (
                  <SummaryRow label="VAT" value={totals.vatAmount} />
                )}
                {couponApplied && (
                  <SummaryRow label="Discount" value={`-${totals.discountAmount}`} />
                )}
                <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-[15px] font-extrabold text-slate-900">
                  <dt>Total</dt>
                  <dd>{formatMoney(totals.total)}</dd>
                </div>
              </dl>

              <p className="mt-3 text-[11px] text-slate-400">
                Totals come from your shared Brags and Shnoup Basket
                {cartId ? ` (${cartId})` : ''}. They are for reference only.
              </p>
            </section>
          )}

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
          if (confirmAction?.type === 'remove') removeItem(confirmAction.id)
          else if (confirmAction?.type === 'clear') {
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

/** The API sends decimal strings ("0.00"), so they are formatted, not parsed. */
function formatMoney(value: string) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return value
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount)
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  const negative = value.startsWith('-')
  const formatted = negative ? `-${formatMoney(value.slice(1))}` : formatMoney(value)

  return (
    <div className="flex items-center justify-between text-slate-600">
      <dt>{label}</dt>
      <dd className="font-semibold text-slate-900">{formatted}</dd>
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
