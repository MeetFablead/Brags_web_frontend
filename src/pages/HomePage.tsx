import { BragDropBanner } from '@/components/home/BragDropBanner'
import { CategoryTiles } from '@/components/home/CategoryTiles'
import { DailyBragBanner } from '@/components/home/DailyBragBanner'
import { HeroBanner } from '@/components/home/HeroBanner'
import { HowItWorks } from '@/components/home/HowItWorks'
import { LatestShnoupons } from '@/components/home/LatestShnoupons'
import { ListingSection } from '@/components/home/ListingSection'
import { LocationScopeRow } from '@/components/home/LocationScopeRow'
import { LocalBusinesses } from '@/components/home/LocalBusinesses'
import { NewsletterStrip } from '@/components/home/NewsletterStrip'
import { OurStoryBanner } from '@/components/home/OurStoryBanner'
import { PromoBanners } from '@/components/home/PromoBanners'
import { RegistrationPrompt } from '@/components/home/RegistrationPrompt'
import { hasSeller, videoToListing } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import { fetchHomepageContent, selectHomepageContent, selectHomepageStatus } from '@/store/cmsSlice'
import {
  fetchVideos,
  selectVideos,
  selectVideosError,
  selectVideosStatus,
} from '@/store/catalogueSlice'
import { selectLocationQuery } from '@/store/locationSlice'
import {
  loadRecentlyViewed,
  selectRecentlyViewed,
  selectRecentlyViewedError,
  selectRecentlyViewedStatus,
} from '@/store/recentlyViewedSlice'
import { useEffect, useMemo } from 'react'

/** Cards shown in the featured row; the feed is paged, the homepage shows one row. */
const FEATURED_ROW_SIZE = 12

/**
 * How many feed rows to ask for to fill that row.
 *
 * Deliberately much larger than the row itself. The feed is ordered
 * newest-first and mixes external web cards in with real listings; the cards
 * have no seller, so `hasSeller` drops them from the product rows. On staging
 * they outnumber real listings roughly 45:1, so a page of 12 came back as 12
 * web cards and the row rendered empty. `customer/videos` offers no flag to
 * exclude them (`is_web_card`, `registered_only` and the like are all ignored),
 * so the only lever here is to over-fetch and filter. 50 is the server's cap.
 */
const FEATURED_FETCH_SIZE = 50

export function HomePage() {
  const dispatch = useAppDispatch()
  const signedIn = useAppSelector(selectIsAuthenticated)
  const videos = useAppSelector(selectVideos)
  const homepage = useAppSelector(selectHomepageContent)
  const homepageStatus = useAppSelector(selectHomepageStatus)
  // `failed` counts as ready: the CMS-driven banners fall back to their own
  // defaults, so a failed fetch must not hide them for ever.
  const cmsReady = Boolean(homepage) || homepageStatus === 'failed'
  const headings = homepage?.sections?.section_headings
  const featuredHeading = headings?.featured_discoveries
  const recentHeading = headings?.recently_viewed

  useEffect(() => {
    dispatch(fetchHomepageContent())
  }, [dispatch])
  const videosStatus = useAppSelector(selectVideosStatus)
  const videosError = useAppSelector(selectVideosError)
  const recentlyViewed = useAppSelector(selectRecentlyViewed)
  const recentStatus = useAppSelector(selectRecentlyViewedStatus)
  const recentError = useAppSelector(selectRecentlyViewedError)

  /*
   * The location filter the three home sections share. Serialised for the
   * dependency array: it is rebuilt on every render, so comparing the object
   * itself would refetch the feed on each one.
   */
  const locationQuery = useAppSelector(selectLocationQuery)
  const locationKey = JSON.stringify(locationQuery)

  /*
   * Refetched whenever the location changes, not only when the store is cold:
   * the feed is filtered server-side, so a cached page belongs to whichever
   * place was selected when it was fetched.
   */
  useEffect(() => {
    const promise = dispatch(
      fetchVideos({ page: 1, per_page: FEATURED_FETCH_SIZE, ...JSON.parse(locationKey) }),
    )
    return () => promise.abort()
  }, [dispatch, locationKey])

  // Tracked per browser for guests and per account once signed in, so it is
  // refetched whenever the identity behind it could have changed.
  useEffect(() => {
    const promise = dispatch(loadRecentlyViewed())
    return () => promise.abort()
  }, [dispatch, signedIn])

  // External web cards carry no seller, so they are left out of the product
  // rows; they still reach consumers through search.
  const featured = useMemo(
    () => videos.filter(hasSeller).slice(0, FEATURED_ROW_SIZE).map(videoToListing),
    [videos],
  )

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pt-2.5 pb-10 sm:gap-10">
      {/* Hero and tiles stay tightly grouped, as in the design */}
      <div className="flex flex-col gap-5">
        <LocationScopeRow />
        <HeroBanner />
        <CategoryTiles />
      </div>

      <LatestShnoupons />

      {featuredHeading?.visible !== false && (
        <ListingSection
          id="featured"
          title={featuredHeading?.title?.trim() || 'Featured discoveries'}
          listings={featured}
          actionLabel={featuredHeading?.link_label?.trim() || 'See all'}
          actionTo={featuredHeading?.link_url?.trim() || '/browse/featured'}
          loading={videosStatus === 'loading'}
          error={videosError}
          onRetry={() => {
            void dispatch(fetchVideos({ page: 1, per_page: FEATURED_FETCH_SIZE, ...locationQuery }))
          }}
          emptyMessage="No discoveries to show just yet. Check back soon."
        />
      )}

      {cmsReady && <PromoBanners />}

      <LocalBusinesses />

      {/* Hidden entirely until there is something to show — an empty row of
          "Recently viewed" on a first visit is just noise. */}
      {recentHeading?.visible !== false &&
        (recentlyViewed.length > 0 || recentStatus === 'loading' || recentError) && (
          <ListingSection
            id="recently-viewed"
            title={recentHeading?.title?.trim() || 'Recently viewed'}
            listings={recentlyViewed}
            actionLabel={recentHeading?.link_label?.trim() || 'See all'}
            actionTo={recentHeading?.link_url?.trim() || '/browse/recently-viewed'}
            loading={recentStatus === 'loading'}
            error={recentError}
            onRetry={() => {
              void dispatch(loadRecentlyViewed())
            }}
          />
        )}

      {cmsReady && (
        <>
          <HowItWorks />

          <div className="flex flex-col gap-3.5 sm:gap-5">
            <OurStoryBanner />

            <div className="grid gap-3.5 sm:gap-5 lg:grid-cols-2">
              <DailyBragBanner />
              <BragDropBanner />
            </div>
          </div>

          <RegistrationPrompt />

          <NewsletterStrip />
        </>
      )}
    </div>
  )
}
