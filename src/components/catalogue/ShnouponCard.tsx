import { listingHref } from '@/lib/videoListing'
import type { Listing } from '@/types/catalogue'
import { Link, useNavigate } from 'react-router-dom'

/**
 * A product that carries a Shnoupon, as the app presents it: the ribbon across
 * the top-left corner of the image, then the product title and the publisher.
 *
 * A Shnoupon is not a record of its own — it is a discount code attached to a
 * product — so the card is the product, and the ribbon carries the offer.
 *
 * It deliberately has no Wishlist control: this is an advert for a code, and
 * the listing it leads to is where saving belongs.
 */
export function ShnouponCard({
  listing,
  /**
   * The ribbon label. "SHNOUPON" until the code's worth is known, which needs
   * the signed-in wallet from `customer/coupons`; never a figure we invented.
   */
  discount,
}: {
  listing: Listing
  discount: string
}) {
  const navigate = useNavigate()
  const to = listingHref(listing)

  return (
    <article
      onClick={() => navigate(to)}
      className="cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:shadow-md"
    >
      <div className="relative">
        <img
          src={listing.imageUrl}
          alt={listing.title}
          loading="lazy"
          className="aspect-[4/3] w-full object-cover"
        />
        {/* Pinned bottom-left, as the app has it. */}
        <span className="bg-badge absolute bottom-2 left-2 rounded-full px-2.5 py-[3px] text-[10px] font-extrabold tracking-wide text-white uppercase">
          {discount}
        </span>
      </div>

      <div className="min-w-0 px-3 py-2.5">
        {/* The app heads these cards with the code itself, not the product
            title — the code is what the card is advertising. The title is kept
            as the accessible name so the link still says what it opens. */}
        <h3 className="truncate text-[13px] font-bold text-slate-900">
          <Link
            to={to}
            onClick={(e) => e.stopPropagation()}
            title={listing.title}
            className="hover:underline"
          >
            {listing.shnouponCode ?? listing.title}
          </Link>
        </h3>
        {listing.businessId ? (
          <p className="truncate text-[11px] text-slate-500">
            <Link
              to={`/business/${listing.businessId}`}
              onClick={(e) => e.stopPropagation()}
              className="hover:text-accent-600 font-medium hover:underline"
            >
              {listing.businessName}
            </Link>
          </p>
        ) : (
          <p className="truncate text-[11px] text-slate-500">{listing.businessName}</p>
        )}
      </div>
    </article>
  )
}

/** The card's placeholder, so every grid that uses it loads the same shape. */
export function ShnouponCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="aspect-[4/3] w-full bg-slate-200" />
      <div className="space-y-2 px-3 py-2.5">
        <div className="h-3 w-3/4 rounded bg-slate-200" />
        <div className="h-2.5 w-1/3 rounded bg-slate-100" />
      </div>
    </div>
  )
}
