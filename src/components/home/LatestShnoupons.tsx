import { ShnouponCard, ShnouponCardSkeleton } from '@/components/catalogue/ShnouponCard'
import { SectionHeading } from '@/components/home/SectionHeading'
import { feedToShnouponEntries } from '@/lib/shnouponEntries'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import { selectVideos, selectVideosStatus } from '@/store/catalogueSlice'
import { loadCoupons, selectCoupons } from '@/store/couponsSlice'
import { useEffect, useMemo } from 'react'

const MAX_CARDS = 4

/**
 * Products carrying a Shnoupon.
 *
 * A Shnoupon is not a standalone record — it is a discount code attached to a
 * product, so each card is a product: its own image, title and publisher, with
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

  const entries = useMemo(
    () => feedToShnouponEntries(videos, coupons).slice(0, MAX_CARDS),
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
            <li key={index}>
              <ShnouponCardSkeleton />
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
            <ShnouponCard listing={entry.listing} discount={entry.discount} />
          </li>
        ))}
      </ul>
    </section>
  )
}
