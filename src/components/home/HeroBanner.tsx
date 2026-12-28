import { heroImages } from '@/data/homeContent'
import { useVoiceSearch } from '@/hooks/useVoiceSearch'
import { useAppSelector } from '@/store'
import { selectHomepageContent, selectHomepageStatus } from '@/store/cmsSlice'
import { ArrowRight, Mic, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export function HeroBanner() {
  const [wynQuery, setWynQuery] = useState('')
  const navigate = useNavigate()
  const homepage = useAppSelector(selectHomepageContent)
  const homepageStatus = useAppSelector(selectHomepageStatus)
  const hero = homepage?.sections?.hero_banner ?? homepage?.hero

  const submitWyn = (text: string) => {
    const trimmed = text.trim()
    if (trimmed) navigate(`/search?q=${encodeURIComponent(trimmed)}&mode=ai`)
  }

  const { listening, voiceError, startVoiceSearch } = useVoiceSearch((transcript) => {
    setWynQuery(transcript)
    submitWyn(transcript)
  })

  if (!homepage && (homepageStatus === 'idle' || homepageStatus === 'loading')) {
    return (
      <section
        aria-busy="true"
        aria-label="Loading hero banner"
        className="bg-navy-800 h-[210px] w-full animate-pulse rounded-xl sm:h-[250px] lg:h-[300px]"
      />
    )
  }

  if (hero?.visible === false) return null

  const img0 = {
    url: hero?.images?.[0]?.url?.trim() || heroImages.headphones,
    alt: hero?.images?.[0]?.alt?.trim() || 'Discover local products on Brags',
  }
  const img1 = {
    url: hero?.images?.[1]?.url?.trim() || heroImages.coast,
    alt: hero?.images?.[1]?.alt?.trim() || 'Book trusted services near you',
  }
  const img2 = {
    url: hero?.images?.[2]?.url?.trim() || heroImages.food,
    alt: hero?.images?.[2]?.alt?.trim() || 'Save with exclusive Shnoupon offers',
  }
  return (
    <section className="bg-navy-800 relative overflow-hidden rounded-xl">
      {/* Image strip */}
      <div className="flex h-[210px] w-full sm:h-[250px] lg:h-[300px]">
        {/* The two side photos are dropped on phones so the headline keeps its width */}
        <div className="relative w-full shrink-0 sm:w-[56%]">
          <img
            src={img0.url}
            alt={img0.alt}
            className="h-full w-full object-cover object-right"
          />
          {/* Navy wash so the headline stays legible over the photo */}
          <div className="from-navy-900 via-navy-900/95 absolute inset-0 bg-gradient-to-r to-transparent" />
        </div>

        <div className="hidden w-[20%] shrink-0 sm:block">
          <img src={img1.url} alt={img1.alt} className="h-full w-full object-cover" />
        </div>

        <div className="hidden w-[24%] shrink-0 sm:block">
          <img src={img2.url} alt={img2.alt} className="h-full w-full object-cover" />
        </div>
      </div>

      {/* Copy */}
      <div className="absolute inset-y-0 left-0 flex max-w-[70%] flex-col justify-center pl-5 sm:max-w-[48%] sm:pl-8 lg:pl-10">
        <h1 className="text-[22px] leading-[1.12] font-extrabold text-white sm:text-[30px] lg:text-[38px]">
          {hero?.headline ?? hero?.h1_title ?? (
            <>
              Find anything.
              <br />
              Anywhere.
            </>
          )}
        </h1>

        <p className="mt-2.5 text-[13px] leading-snug text-white/85 lg:mt-3.5 lg:text-[15px]">
          {hero?.subtitle ?? (
            <>
              Products, services, experiences
              <br />
              and local businesses.
            </>
          )}
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            submitWyn(wynQuery)
          }}
          className="mt-4 hidden w-full max-w-md items-center rounded-full bg-white p-1 shadow-lg sm:flex"
        >
          <Sparkles className="text-accent-500 ml-3 h-4 w-4 shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={wynQuery}
            onChange={(e) => setWynQuery(e.target.value)}
            placeholder="Ask Wyn — AI search..."
            aria-label="Ask Wyn AI Search"
            className="min-w-0 flex-1 bg-transparent px-2.5 text-[13px] text-slate-800 outline-none placeholder:text-slate-400"
          />
          <button
            type="button"
            onClick={startVoiceSearch}
            aria-label={listening ? 'Stop voice search' : 'Voice search with Ask Wyn'}
            title={listening ? 'Listening...' : 'Voice search with Ask Wyn'}
            className={`mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-full transition ${
              listening ? 'animate-pulse bg-red-50 text-red-600' : 'text-slate-400 hover:bg-slate-100'
            }`}
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="submit"
            className="bg-accent-500 hover:bg-accent-600 shrink-0 rounded-full px-4 py-1.5 text-[12px] font-bold text-white transition"
          >
            Ask Wyn
          </button>
        </form>
        {voiceError && (
          <p role="alert" className="mt-1.5 hidden text-[11px] font-medium text-red-200 sm:block">
            {voiceError}
          </p>
        )}

        <Link
          to="/browse/products"
          className="text-navy-900 mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2 text-[13px] font-bold transition hover:bg-slate-100 sm:hidden"
        >
          Explore Now
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
