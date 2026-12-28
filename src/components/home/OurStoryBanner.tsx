import shopfront from '@/assets/story/brags-shopfront.jpg'
import { useAppSelector } from '@/store'
import { selectHomepageContent } from '@/store/cmsSlice'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

/** Homepage banner highlighting Brags' family beginnings and linking to Our Story. */
export function OurStoryBanner() {
  const homepage = useAppSelector(selectHomepageContent)
  const story = homepage?.sections?.our_story_banner ?? homepage?.our_story_banner
  if (story?.visible === false) return null

  return (
    <section
      aria-labelledby="our-story-banner"
      className="bg-navy-800 relative isolate overflow-hidden rounded-2xl"
    >
      <img
        src={shopfront}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover object-center opacity-40 sm:w-[62%] sm:opacity-60"
      />
      <div
        aria-hidden="true"
        className="from-navy-800 via-navy-800/95 to-navy-800/40 absolute inset-0 bg-gradient-to-r sm:to-transparent"
      />

      <div className="relative flex flex-col items-start gap-5 px-6 py-10 sm:px-10 sm:py-14">
        <div className="max-w-md">
          <p className="text-accent-400 text-[11px] font-bold tracking-[0.18em] uppercase">
            {story?.badge ?? 'The Brags Story'}
          </p>
          <h2
            id="our-story-banner"
            className="mt-2 text-2xl leading-tight font-extrabold text-white sm:text-[32px]"
          >
            {story?.title ?? 'The Brags Story'}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-white/85">
            {story?.description ?? 'Our family beginnings.'}
          </p>
        </div>

        <Link
          to={story?.cta_url ?? '/our-story'}
          className="bg-accent-500 hover:bg-accent-600 inline-flex items-center gap-2 rounded-full px-6 py-3 text-[13px] font-bold text-white transition"
        >
          {story?.cta_label ?? 'Read Our Story'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
