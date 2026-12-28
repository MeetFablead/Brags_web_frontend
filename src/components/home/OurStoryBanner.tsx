import shopfront from '@/assets/story/brags-shopfront.jpg'
import { useAppSelector } from '@/store'
import { selectHomepageContent } from '@/store/cmsSlice'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

/** Homepage banner highlighting Brags' family beginnings and linking to Our Story. */
export function OurStoryBanner() {
  const homepage = useAppSelector(selectHomepageContent)
  const story = homepage?.sections?.our_story_banner ?? homepage?.our_story_banner
  if (story?.visible === false) return null

  const title = story?.title ?? 'The Brags Story'
  const description = story?.description ?? 'Our family beginnings, the journey so far and what’s next.'
  const ctaLabel = story?.cta_label ?? 'Read Our Story'
  const ctaUrl = story?.cta_url ?? '/our-story'
  const imageUrl = story?.image_url?.trim() || shopfront
  const imageAlt = story?.image_alt?.trim() || title

  return (
    <section aria-labelledby="our-story-banner">
      {/* Mobile horizontal feature card */}
      <Link
        to={ctaUrl}
        className="hover:border-accent-400 flex items-stretch overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition sm:hidden"
      >
        <img
          src={imageUrl}
          alt={imageAlt}
          loading="lazy"
          className="w-28 shrink-0 object-cover"
        />
        <div className="flex min-w-0 flex-1 items-center gap-2 py-3 pr-3 pl-3.5">
          <div className="min-w-0 flex-1">
            <h2 className="text-[15px] font-extrabold text-slate-900">{title}</h2>
            <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-slate-600">
              {description}
            </p>
            <span className="text-accent-600 mt-2 inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-[11.5px] font-bold">
              {ctaLabel}
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </span>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
        </div>
      </Link>

      {/* Desktop / tablet hero-style story banner */}
      <div className="bg-navy-800 relative isolate hidden overflow-hidden rounded-2xl sm:block">
        <img
          src={imageUrl}
          alt={imageAlt}
          loading="lazy"
          className="pointer-events-none absolute inset-y-0 right-0 h-full w-[62%] object-cover object-center opacity-60"
        />
        <div
          aria-hidden="true"
          className="from-navy-800 via-navy-800/95 absolute inset-0 bg-gradient-to-r to-transparent"
        />

        <div className="relative flex flex-col items-start gap-5 px-10 py-14">
          <div className="max-w-md">
            <p className="text-accent-400 text-[11px] font-bold tracking-[0.18em] uppercase">
              {story?.badge ?? 'The Brags Story'}
            </p>
            <h2
              id="our-story-banner"
              className="mt-2 text-[32px] leading-tight font-extrabold text-white"
            >
              {title}
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-white/85">{description}</p>
          </div>

          <Link
            to={ctaUrl}
            className="bg-accent-500 hover:bg-accent-600 inline-flex items-center gap-2 rounded-full px-6 py-3 text-[13px] font-bold text-white transition"
          >
            {ctaLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
