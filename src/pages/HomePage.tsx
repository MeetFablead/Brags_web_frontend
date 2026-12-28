import { BragDropBanner } from '@/components/home/BragDropBanner'
import { CategoryTiles } from '@/components/home/CategoryTiles'
import { DailyBragBanner } from '@/components/home/DailyBragBanner'
import { HeroBanner } from '@/components/home/HeroBanner'
import { HowItWorks } from '@/components/home/HowItWorks'
import { LatestShnoupons } from '@/components/home/LatestShnoupons'
import { ListingSection } from '@/components/home/ListingSection'
import { LocalBusinesses } from '@/components/home/LocalBusinesses'
import { NewsletterStrip } from '@/components/home/NewsletterStrip'
import { OurStoryBanner } from '@/components/home/OurStoryBanner'
import { PromoBanners } from '@/components/home/PromoBanners'
import { RegistrationPrompt } from '@/components/home/RegistrationPrompt'
import { hasSeller, videoToListing } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import { fetchHomepageContent } from '@/store/cmsSlice'
import {
  fetchVideos,
  selectVideos,
  selectVideosError,
  selectVideosStatus,
} from '@/store/catalogueSlice'
import {
  loadRecentlyViewed,
  selectRecentlyViewed,
  selectRecentlyViewedError,
  selectRecentlyViewedStatus,
} from '@/store/recentlyViewedSlice'
import { useEffect, useMemo } from 'react'

/** Cards in the featured row; the feed is paged, the homepage shows one row. */
const FEATURED_PER_PAGE = 12

export function HomePage() {
  const dispatch = useAppDispatch()
  const signedIn = useAppSelector(selectIsAuthenticated)
  const videos = useAppSelector(selectVideos)

  useEffect(() => {
    dispatch(fetchHomepageContent())
  }, [dispatch])
  const videosStatus = useAppSelector(selectVideosStatus)
  const videosError = useAppSelector(selectVideosError)
  const recentlyViewed = useAppSelector(selectRecentlyViewed)
  const recentStatus = useAppSelector(selectRecentlyViewedStatus)
  const recentError = useAppSelector(selectRecentlyViewedError)

  // The feed outlives this page, so it is only fetched when nothing is cached.
  useEffect(() => {
    if (videosStatus === 'idle') {
      void dispatch(fetchVideos({ page: 1, per_page: FEATURED_PER_PAGE }))
    }
  }, [dispatch, videosStatus])

  // Tracked per browser for guests and per account once signed in, so it is
  // refetched whenever the identity behind it could have changed.
  useEffect(() => {
    const promise = dispatch(loadRecentlyViewed())
    return () => promise.abort()
  }, [dispatch, signedIn])

  // External web cards carry no seller, so they are left out of the product
  // rows; they still reach consumers through search.
  const featured = useMemo(() => videos.filter(hasSeller).map(videoToListing), [videos])

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pt-2.5 pb-10 sm:gap-10">
      {/* Hero and tiles stay tightly grouped, as in the design */}
      <div className="flex flex-col gap-5">
        <HeroBanner />
        <CategoryTiles />
      </div>

      <LatestShnoupons />

      <ListingSection
        id="featured"
        title="Featured discoveries"
        listings={featured}
        actionLabel="See all"
        actionTo="/browse/featured"
        loading={videosStatus === 'loading'}
        error={videosError}
        onRetry={() => {
          void dispatch(fetchVideos({ page: 1, per_page: FEATURED_PER_PAGE }))
        }}
        emptyMessage="No discoveries to show just yet. Check back soon."
      />

      <PromoBanners />

      <LocalBusinesses />

      {/* Hidden entirely until there is something to show — an empty row of
          "Recently viewed" on a first visit is just noise. */}
      {(recentlyViewed.length > 0 || recentStatus === 'loading' || recentError) && (
        <ListingSection
          id="recently-viewed"
          title="Recently viewed"
          listings={recentlyViewed}
          actionLabel="See all"
          actionTo="/browse/recently-viewed"
          loading={recentStatus === 'loading'}
          error={recentError}
          onRetry={() => {
            void dispatch(loadRecentlyViewed())
          }}
        />
      )}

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
    </div>
  )
}
