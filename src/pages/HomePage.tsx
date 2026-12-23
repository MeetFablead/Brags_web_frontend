import { CategoryTiles } from '@/components/home/CategoryTiles'
import { HeroBanner } from '@/components/home/HeroBanner'
import { HowItWorks } from '@/components/home/HowItWorks'
import { LatestShnoupons } from '@/components/home/LatestShnoupons'
import { ListingSection } from '@/components/home/ListingSection'
import { LocalBusinesses } from '@/components/home/LocalBusinesses'
import { NewsletterStrip } from '@/components/home/NewsletterStrip'
import { OurStoryBanner } from '@/components/home/OurStoryBanner'
import { PromoBanners } from '@/components/home/PromoBanners'
import { RegistrationPrompt } from '@/components/home/RegistrationPrompt'
import { recentlyViewed } from '@/data/homeContent'
import { videoToListing } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  fetchVideos,
  selectVideos,
  selectVideosError,
  selectVideosStatus,
} from '@/store/catalogueSlice'
import { useEffect, useMemo } from 'react'

/** Cards in the featured row; the feed is paged, the homepage shows one row. */
const FEATURED_PER_PAGE = 12

export function HomePage() {
  const dispatch = useAppDispatch()
  const videos = useAppSelector(selectVideos)
  const videosStatus = useAppSelector(selectVideosStatus)
  const videosError = useAppSelector(selectVideosError)

  // The feed outlives this page, so it is only fetched when nothing is cached.
  useEffect(() => {
    if (videosStatus === 'idle') {
      void dispatch(fetchVideos({ page: 1, per_page: FEATURED_PER_PAGE }))
    }
  }, [dispatch, videosStatus])

  const featured = useMemo(() => videos.map(videoToListing), [videos])

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-4 pt-2.5 pb-10">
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

      <ListingSection
        id="recently-viewed"
        title="Recently viewed"
        listings={recentlyViewed}
        actionLabel="See all"
        actionTo="/browse/recently-viewed"
      />

      <HowItWorks />

      <OurStoryBanner />

      <RegistrationPrompt />

      <NewsletterStrip />
    </div>
  )
}
