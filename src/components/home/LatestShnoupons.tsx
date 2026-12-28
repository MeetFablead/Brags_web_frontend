import { ShnouponCard, ShnouponCardSkeleton } from '@/components/catalogue/ShnouponCard'
import { SectionHeading } from '@/components/home/SectionHeading'
import { feedToShnouponEntries } from '@/lib/shnouponEntries'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import {
  fetchShnouponFeed,
  selectShnouponVideos,
  selectShnouponVideosStatus,
} from '@/store/catalogueSlice'
import { selectLocationQuery } from '@/store/locationSlice'
import { selectHomepageContent } from '@/store/cmsSlice'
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
  const videos = useAppSelector(selectShnouponVideos)
  const videosStatus = useAppSelector(selectShnouponVideosStatus)
  const locationQuery = useAppSelector(selectLocationQuery)
  const locationKey = JSON.stringify(locationQuery)
  const coupons = useAppSelector(selectCoupons)
  const heading =
    useAppSelector(selectHomepageContent)?.sections?.section_headings?.latest_shnoupons

  /*
   * Its own query (`shnoupons_only=1`), not a sieve over the shared feed: a
   * page of the newest listings rarely contains four that carry a code, so the
   * row used to come back empty while plenty of offers existed.
   */
  useEffect(() => {
    const promise = dispatch(fetchShnouponFeed(JSON.parse(locationKey)))
    return () => promise.abort()
  }, [dispatch, locationKey])

  useEffect(() => {
    if (!signedIn) return
    const promise = dispatch(loadCoupons())
    return () => promise.abort()
  }, [dispatch, signedIn])

  const entries = useMemo(
    () => feedToShnouponEntries(videos, coupons).slice(0, MAX_CARDS),
    [videos, coupons],
  )

  if (heading?.visible === false) return null

  const title = heading?.title?.trim() || 'Latest Shnoupons'
  const actionLabel = heading?.link_label?.trim() || 'View all offers'
  const actionTo = heading?.link_url?.trim() || '/shnoupons'

  // The feed is still loading, or nothing carries a code: show no empty row.
  if (entries.length === 0) {
    if (videosStatus !== 'loading') return null
    return (
      <section aria-labelledby="latest-shnoupons">
        <SectionHeading
          id="latest-shnoupons"
          title={title}
          actionLabel={actionLabel}
          actionTo={actionTo}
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
        title={title}
        actionLabel={actionLabel}
        actionTo={actionTo}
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
