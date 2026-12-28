import dailyBragImage from '@/assets/daily-brag-banner.jpg'
import { useAppSelector } from '@/store'
import { selectHomepageContent } from '@/store/cmsSlice'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

/**
 * Homepage feature banner for The Daily Brag, linking directly to `/daily-brag`.
 */
export function DailyBragBanner() {
  const cms = useAppSelector(selectHomepageContent)?.sections?.daily_brag_banner
  if (cms?.visible === false) return null

  const badge = cms?.badge?.trim() || 'Blog & Editorial'
  const title = cms?.title?.trim() || 'The Daily Brag'
  const description =
    cms?.subtitle?.trim() ||
    cms?.description?.trim() ||
    'News, tips, ideas and inspiration from local businesses and the Brags community.'
  const ctaLabel = cms?.cta_label?.trim() || 'Catch up here'
  const ctaUrl = cms?.cta_url?.trim() || '/daily-brag'
  const imageUrl = cms?.image_url?.trim() || dailyBragImage
  const imageAlt = cms?.image_alt?.trim() || 'The Daily Brag — Catch up here.'

  return (
    <section aria-labelledby="daily-brag-banner" className="h-full">
      <Link
        to={ctaUrl}
        className="group hover:border-accent-400 sm:bg-tile flex h-full flex-row items-stretch overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md sm:h-[196px] sm:shadow-none"
      >
        <div className="w-32 shrink-0 overflow-hidden bg-[#e8e8ea] sm:w-auto">
          <img
            src={imageUrl}
            alt={imageAlt}
            loading="lazy"
            className="h-full w-full object-contain sm:w-auto"
          />
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2 py-3 pr-3 pl-3.5 sm:p-6">
          <div className="flex min-w-0 flex-1 flex-col items-start text-left">
            <span className="bg-navy-800/10 text-navy-800 hidden rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase sm:inline-block">
              {badge}
            </span>
            <h2
              id="daily-brag-banner"
              className="sm:text-navy-800 text-[15px] font-extrabold text-slate-900 sm:mt-2 sm:text-xl"
            >
              {title}
            </h2>
            <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-slate-600 sm:mt-1 sm:line-clamp-none sm:text-[12.5px] sm:leading-relaxed">
              {description}
            </p>
            <span className="text-accent-600 sm:bg-navy-800 sm:group-hover:bg-navy-900 mt-2 inline-flex w-fit items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-[11.5px] font-bold transition sm:mt-3 sm:gap-1.5 sm:px-4 sm:py-2 sm:text-[12px] sm:text-white">
              {ctaLabel}
              <ArrowRight
                className="h-3 w-3 transition-transform group-hover:translate-x-0.5 sm:h-3.5 sm:w-3.5"
                aria-hidden="true"
              />
            </span>
          </div>

          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 sm:hidden" aria-hidden="true" />
        </div>
      </Link>
    </section>
  )
}
