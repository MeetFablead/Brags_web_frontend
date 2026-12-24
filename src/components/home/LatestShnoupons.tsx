import { findCouponByCode, formatCouponValue, isCouponRedeemable } from '@/api/coupons'
import { SectionHeading } from '@/components/home/SectionHeading'
import { GuestLoginPrompt } from '@/components/modals/GuestLoginPrompt'
import { useToggleWishlist } from '@/hooks/useToggleWishlist'
import { cn } from '@/lib/cn'
import { videoToListing } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import { selectVideos, selectVideosStatus } from '@/store/catalogueSlice'
import { loadCoupons, selectCoupons } from '@/store/couponsSlice'
import type { Listing } from '@/types/catalogue'
import { Heart } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const MAX_CARDS = 4

interface ShnouponEntry {
  listing: Listing
  /** The flash over the image, upper-cased, e.g. "20% OFF". */
  discount: string
  /**
   * The card's heading. Reads as the offer rather than the bare product name
   * — "20% off headphones", not "headphones" — so the row sells the discount.
   */
  title: string
}

/**
 * Products carrying a Shnoupon.
 *
 * A Shnoupon is not a standalone record — it is a discount code attached to a
 * product, so each card is a product: its own image, title and business, with
 * the code's value flashed over the image.
 *
 * `customer/coupons` needs a bearer token, so a guest cannot be told what the
 * discount is worth. That matches the brief: revealing a Shnoupon is gated
 * behind registration. Guests see the product and that an offer exists.
 */
export function LatestShnoupons() {
  const dispatch = useAppDispatch()
  const signedIn = useAppSelector(selectIsAuthenticated)
  const videos = useAppSelector(selectVideos)
  const videosStatus = useAppSelector(selectVideosStatus)
  const coupons = useAppSelector(selectCoupons)

  useEffect(() => {
    if (!signedIn) return
    const promise = dispatch(loadCoupons())
    return () => promise.abort()
  }, [dispatch, signedIn])

  const entries = useMemo<ShnouponEntry[]>(
    () =>
      videos
        // Only products that actually advertise a code belong in this row.
        .filter((item) => item.shnoupon_code.trim().length > 0)
        .map((item) => {
          const listing = videoToListing(item)
          const coupon = findCouponByCode(coupons, item.shnoupon_code)
          const known = coupon !== undefined && isCouponRedeemable(coupon)
          // Without the coupon the worth is unknown; never invent a figure.
          const value = known ? formatCouponValue(coupon) : null
          return {
            listing,
            discount: (value ?? 'Shnoupon').toUpperCase(),
            title: value === null ? listing.title : `${value} ${listing.title}`,
          }
        })
        .slice(0, MAX_CARDS),
    [videos, coupons],
  )

  // The feed is still loading, or nothing carries a code: show no empty row.
  if (entries.length === 0) {
    if (videosStatus !== 'loading') return null
    return (
      <section aria-labelledby="latest-shnoupons">
        <SectionHeading
          id="latest-shnoupons"
          title="Latest Shnoupons"
          actionLabel="View all offers"
          actionTo="/shnoupons"
        />
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: MAX_CARDS }, (_, index) => (
            <li
              key={index}
              className="animate-pulse overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
            >
              <div className="aspect-[5/2] w-full bg-slate-200" />
              <div className="space-y-2 px-3 py-2.5">
                <div className="h-3 w-3/4 rounded bg-slate-200" />
                <div className="h-2.5 w-1/3 rounded bg-slate-100" />
              </div>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <section aria-labelledby="latest-shnoupons">
      <SectionHeading
        id="latest-shnoupons"
        title="Latest Shnoupons"
        actionLabel="View all offers"
        actionTo="/shnoupons"
      />

      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {entries.map((entry) => (
          <li key={entry.listing.id}>
            <ShnouponCard entry={entry} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function ShnouponCard({ entry }: { entry: ShnouponEntry }) {
  const { listing, discount, title } = entry
  const [gateOpen, setGateOpen] = useState(false)
  const saved = useAppSelector((state) =>
    state.wishlist.items.some((item) => item.id === listing.id),
  )
  const { toggle, savingId } = useToggleWishlist()
  const navigate = useNavigate()
  const to = `/listing/${listing.id}`

  return (
    <>
      <article
        onClick={() => navigate(to)}
        className="cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition hover:shadow-md"
      >
        <div className="relative">
          <img
            src={listing.imageUrl}
            alt={title}
            loading="lazy"
            className="aspect-[5/2] w-full object-cover"
          />
          <span className="bg-badge absolute bottom-2 left-3 rounded-full px-2.5 py-[3px] text-[10px] font-bold text-white">
            {discount}
          </span>
        </div>

        <div className="flex items-start justify-between gap-2 px-3 py-2.5">
          <div className="min-w-0">
            <h3 className="truncate text-[13px] font-bold text-slate-900">
              <Link to={to} onClick={(e) => e.stopPropagation()} className="hover:underline">
                {title}
              </Link>
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500">{listing.businessName}</p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              // toggle() returns false when the user is not signed in.
              if (!toggle(listing)) setGateOpen(true)
            }}
            disabled={savingId === listing.id}
            aria-pressed={saved}
            aria-label={
              saved ? `Remove ${listing.title} from Wishlist` : `Save ${listing.title} to Wishlist`
            }
            className="hover:text-badge shrink-0 pt-0.5 text-slate-400 transition disabled:opacity-50"
          >
            <Heart
              className={cn(
                'h-[18px] w-[18px]',
                saved && 'fill-badge text-badge',
                savingId === listing.id && 'animate-pulse',
              )}
            />
          </button>
        </div>
      </article>

      <GuestLoginPrompt
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        reason="save items to your Wishlist"
      />
    </>
  )
}
