import type { Coupon } from '@/api/coupons'
import { findCouponByCode, formatCouponValue, isCouponRedeemable } from '@/api/coupons'
import type { VideoItem } from '@/api/catalogue'
import { isRegisteredListing, videoToListing } from '@/lib/videoListing'
import type { Listing } from '@/types/catalogue'

export interface ShnouponEntry {
  listing: Listing
  /** The ribbon label: the code's worth when known, "SHNOUPON" otherwise. */
  discount: string
}

/**
 * The feed items that advertise a Shnoupon, as cards.
 *
 * The feed is public, which is what lets a guest browse the offers; what a code
 * is *worth* comes from `customer/coupons`, which needs a bearer token. So a
 * guest sees that an offer exists without seeing its value (brief §08), and the
 * worth is never guessed — pass an empty `coupons` list and every ribbon reads
 * "SHNOUPON".
 *
 * External web cards carry no seller, so they stay out of the product rows;
 * they still reach consumers through search.
 */
export function feedToShnouponEntries(items: VideoItem[], coupons: Coupon[]): ShnouponEntry[] {
  return items
    .filter(isRegisteredListing)
    .filter((item) => (item.shnoupon_code ?? '').trim().length > 0)
    .map((item) => {
      const coupon = findCouponByCode(coupons, item.shnoupon_code)
      const value =
        coupon !== undefined && isCouponRedeemable(coupon) ? formatCouponValue(coupon) : null
      return {
        listing: videoToListing(item),
        discount: (value ?? 'Shnoupon').toUpperCase(),
      }
    })
}
