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
import { featuredProducts, recentlyViewed } from '@/data/homeContent'

export function HomePage() {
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
        listings={featuredProducts}
        actionLabel="See all"
        actionTo="/browse/featured"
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
