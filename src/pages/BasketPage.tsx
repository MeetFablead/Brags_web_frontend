import { BasketCountdown } from '@/components/catalogue/BasketCountdown'
import { QuantityStepper } from '@/components/catalogue/QuantityStepper'
import { PageHeader } from '@/components/layout/PageHeader'
import { ConfirmDialog } from '@/components/modals/ConfirmDialog'
import { useAppDispatch, useAppSelector } from '@/store'
import { clearBasket, removeFromBasket, setQuantity } from '@/store/basketSlice'
import { markPurchased } from '@/store/purchasedSlice'
import { toggleWishlist } from '@/store/wishlistSlice'
import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FaArrowUpRightFromSquare,
  FaBasketShopping,
  FaCheck,
  FaClock,
  FaHeart,
  FaTrash,
} from 'react-icons/fa6'

type ConfirmAction = { type: 'remove'; id: string; title: string } | { type: 'clear' } | null

export function BasketPage() {
  const items = useAppSelector((state) => state.basket.items)
  const dispatch = useAppDispatch()
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null)

  /** When the 60 minutes run out the item moves to the Wishlist, as promised. */
  const expire = useCallback(
    (id: string) => () => {
      const entry = items.find((item) => item.listing.id === id)
      if (!entry) return
      dispatch(toggleWishlist(entry.listing))
      dispatch(removeFromBasket(id))
    },
    [dispatch, items],
  )

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Basket"
        subtitle={`${items.length} ${items.length === 1 ? 'item' : 'items'}`}
        crumbs={[{ label: 'Basket' }]}
      />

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
                      dispatch(removeFromBasket(listing.id))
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
                      dispatch(removeFromBasket(listing.id))
                    }}
                    aria-label={`Save ${listing.title} to Wishlist`}
                    className="hover:border-accent-400 grid h-9 w-9 place-items-center rounded-full border border-slate-300 text-slate-500 transition"
                  >
                    <FaHeart className="h-3 w-3" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setConfirmAction({ type: 'remove', id: listing.id, title: listing.title })
                    }
                    aria-label={`Remove ${listing.title} from Basket`}
                    className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 text-slate-500 transition hover:border-red-300 hover:text-red-500"
                  >
                    <FaTrash className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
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
          if (confirmAction?.type === 'remove') dispatch(removeFromBasket(confirmAction.id))
          else if (confirmAction?.type === 'clear') dispatch(clearBasket())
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
