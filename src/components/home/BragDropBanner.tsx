import bragDropImage from '@/assets/bragdrop-banner.png'
import { useAppSelector } from '@/store'
import { selectHomepageContent } from '@/store/cmsSlice'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

/**
 * Homepage promotional banner for BragDrop ("Big Finds. Small Prices."),
 * linking to the dedicated under-£20 browsing page.
 */
export function BragDropBanner() {
  const cms = useAppSelector(selectHomepageContent)?.sections?.bragdrop_banner
  if (cms?.visible === false) return null

  const badge = cms?.badge?.trim() || 'Under £20'
  const title = cms?.title?.trim() || 'BragDrop'
  const subtitle = cms?.subtitle?.trim() || 'Big Finds. Small Prices.'
  const description =
    cms?.description?.trim() ||
    'Automatically curated published listings priced strictly under £20 from registered businesses.'
  const ctaLabel = cms?.cta_label?.trim() || 'Shop BragDrop'
  const ctaUrl = cms?.cta_url?.trim() || '/brag-drop'
  const imageUrl = cms?.image_url?.trim() || bragDropImage
  const imageAlt = cms?.image_alt?.trim() || 'BragDrop — Big Finds. Small Prices.'

  return (
    <section aria-labelledby="bragdrop-banner" className="h-full">
      <Link
        to={ctaUrl}
        className="group hover:border-accent-400 flex h-full flex-row items-stretch overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm transition hover:shadow-md sm:h-[196px] sm:border-transparent sm:bg-black sm:text-white"
      >
        <div className="w-32 shrink-0 overflow-hidden bg-black sm:w-auto">
          <img
            src={imageUrl}
            alt={imageAlt}
            loading="lazy"
            className="h-full w-full object-contain sm:w-auto"
          />
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2 py-3 pr-3 pl-3.5 sm:p-6">
          <div className="flex min-w-0 flex-1 flex-col items-start text-left">
            <span className="hidden rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-sky-300 uppercase sm:inline-block">
              {badge}
            </span>
            <h2 id="bragdrop-banner" className="text-[15px] font-extrabold sm:mt-2 sm:text-xl">
              {title} &ndash; {subtitle}
            </h2>
            <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-slate-600 sm:mt-1 sm:line-clamp-none sm:text-[12.5px] sm:leading-relaxed sm:text-white/75">
              {description}
            </p>
            <span className="text-accent-600 sm:bg-accent-500 sm:group-hover:bg-accent-600 mt-2 inline-flex w-fit items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-[11.5px] font-bold transition sm:mt-3 sm:gap-1.5 sm:px-4 sm:py-2 sm:text-[12px] sm:text-white">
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
