import { useAppSelector } from '@/store'
import { selectHomepageContent } from '@/store/cmsSlice'
import { ArrowRight, HeartHandshake } from 'lucide-react'
import { Link } from 'react-router-dom'

/** Homepage banner highlighting Brags' family beginnings and linking to Our Story. */
export function OurStoryBanner() {
  const homepage = useAppSelector(selectHomepageContent)
  const story = homepage?.sections?.our_story_banner ?? homepage?.our_story_banner
  if (story?.visible === false) return null

  return (
    <section
      aria-labelledby="our-story-banner"
      className="bg-tile flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 px-6 py-6 sm:flex-row sm:items-center sm:px-8"
    >
      <div className="flex items-start gap-4">
        <span className="text-accent-500 grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white shadow-sm">
          <HeartHandshake className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <p className="text-accent-600 text-[11px] font-bold tracking-wider uppercase">
            {story?.badge ?? 'Our Story'}
          </p>
          <h2 id="our-story-banner" className="text-navy-800 mt-0.5 text-lg font-extrabold">
            {story?.title ?? 'Rooted in family beginnings'}
          </h2>
          <p className="mt-1 max-w-xl text-[13px] text-slate-600">
            {story?.description ??
              'Discover how Brags started around a family table to connect people directly with great products, services, experiences, and local businesses.'}
          </p>
        </div>
      </div>

      <Link
        to={story?.cta_url ?? '/our-story'}
        className="bg-navy-800 hover:bg-navy-900 inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-bold text-white transition"
      >
        {story?.cta_label ?? 'Read Our Story'}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  )
}
