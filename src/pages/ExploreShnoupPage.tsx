import shnoupLogo from '@/assets/shnoup_logo.png'
import { ShnouponCard, ShnouponCardSkeleton } from '@/components/catalogue/ShnouponCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { SHNOUP_WEB_URL, openShnoup } from '@/lib/shnoup'
import { feedToShnouponEntries } from '@/lib/shnouponEntries'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import {
  fetchBrowseVideos,
  selectBrowseVideos,
  selectBrowseVideosStatus,
} from '@/store/catalogueSlice'
import { loadCoupons, selectCoupons } from '@/store/couponsSlice'
import { ArrowRight, Heart, ShoppingBasket, Sparkles } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { FaGlobe, FaMobileScreenButton, FaTag } from 'react-icons/fa6'

const FEATURES = [
  {
    icon: Heart,
    title: 'Swipe left to Wishlist',
    body: 'Save products, services, experiences and businesses you love in one tap.',
  },
  {
    icon: ShoppingBasket,
    title: 'Swipe right to Basket',
    body: 'Add discoveries straight to your shared Basket across Shnoup and Brags.',
  },
  {
    icon: Sparkles,
    title: 'Ask Wyn AI-powered discovery',
    body: 'Get instant, tailored recommendations powered by Ask Wyn AI search.',
  },
  {
    icon: FaTag,
    title: 'Exclusive Shnoupons',
    body: 'Unlock member-only discount codes and offers from registered businesses.',
  },
]

/** How much of the feed to scan for offers; only a few are previewed. */
const FEED_PER_PAGE = 100
const PREVIEW_CARDS = 4

/** Screen 8 — Explore Shnoup. */
export function ExploreShnoupPage() {
  const dispatch = useAppDispatch()
  const signedIn = useAppSelector(selectIsAuthenticated)
  const videos = useAppSelector(selectBrowseVideos)
  const videosStatus = useAppSelector(selectBrowseVideosStatus)
  const coupons = useAppSelector(selectCoupons)

  useEffect(() => {
    const promise = dispatch(fetchBrowseVideos({ page: 1, per_page: FEED_PER_PAGE }))
    return () => promise.abort()
  }, [dispatch])

  useEffect(() => {
    if (!signedIn) return
    const promise = dispatch(loadCoupons())
    return () => promise.abort()
  }, [dispatch, signedIn])

  const entries = useMemo(
    () => feedToShnouponEntries(videos, coupons).slice(0, PREVIEW_CARDS),
    [videos, coupons],
  )

  const loading = videosStatus === 'idle' || videosStatus === 'loading'

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Explore Shnoup"
        subtitle="Social meets shopping. The new way to shop."
        crumbs={[{ label: 'Explore Shnoup' }]}
      />

      <section className="bg-navy-800 overflow-hidden rounded-2xl px-6 py-8 text-white sm:px-10 sm:py-10">
        <img src={shnoupLogo} alt="Shnoup" className="mb-4 h-16 w-auto object-contain" />
        <p className="text-accent-400 text-[11px] font-bold tracking-wider uppercase">
          Social meets shopping · The new way to shop
        </p>
        <h2 className="mt-2 max-w-xl text-2xl font-extrabold sm:text-3xl">
          Discover. Swipe. SHNOUP.
        </h2>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-white/80">
          Discover exciting products, services, experiences and businesses through engaging video
          content and AI-powered discovery. Simply swipe to shop. It’s fun, easy and completely
          free.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            // Wrapped, so the click event is not passed as the deep-link path.
            onClick={() => openShnoup()}
            className="text-navy-900 flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[13px] font-bold transition hover:bg-slate-100"
          >
            <FaMobileScreenButton className="h-3.5 w-3.5" aria-hidden="true" />
            Open Shnoup App
          </button>
          <a
            href={SHNOUP_WEB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-[13px] font-semibold text-white transition hover:bg-white/10"
          >
            <FaGlobe className="h-3.5 w-3.5" aria-hidden="true" />
            Explore on Web
          </a>
        </div>

        <p className="mt-5 text-[12px] font-semibold text-white/70">
          Powered by Brags. Two platforms. One experience.
        </p>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ icon: Icon, title, body }) => (
          <article key={title} className="rounded-xl border border-slate-200 bg-white p-5">
            <span className="bg-tile text-accent-500 mb-3 grid h-10 w-10 place-items-center rounded-lg">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-[14px] font-bold text-slate-900">{title}</h3>
            <p className="mt-1 text-[12px] leading-relaxed text-slate-600">{body}</p>
          </article>
        ))}
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 className="text-lg font-extrabold text-slate-900">A preview of what is on Shnoup</h2>
          <Link
            to="/shnoupons"
            className="text-accent-500 hover:text-accent-600 flex shrink-0 items-center gap-1 text-[12px] font-semibold transition"
          >
            See Brags offers
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {entries.length > 0 ? (
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {entries.map((entry) => (
              <li key={entry.listing.id}>
                <ShnouponCard listing={entry.listing} discount={entry.discount} />
              </li>
            ))}
          </ul>
        ) : loading ? (
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-busy="true">
            {Array.from({ length: PREVIEW_CARDS }, (_, index) => (
              <li key={index}>
                <ShnouponCardSkeleton />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-[13px] text-slate-500">
            No offers are running right now — new codes appear as businesses publish them.
          </p>
        )}
      </section>
    </div>
  )
}
