import { PageHeader } from '@/components/layout/PageHeader'
import { latestShnoupons } from '@/data/homeContent'
import { SHNOUP_APP_SCHEME, SHNOUP_WEB_URL, openShnoup } from '@/lib/shnoup'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  FaArrowRightArrowLeft,
  FaGlobe,
  FaMobileScreenButton,
  FaTag,
  FaUserCheck,
} from 'react-icons/fa6'

const FEATURES = [
  {
    icon: FaTag,
    title: 'Offers first',
    body: 'Shnoup leads with discounts: Shnoupons, flash deals and member-only codes.',
  },
  {
    icon: FaUserCheck,
    title: 'One free account',
    body: 'Your Brags sign-in works on Shnoup. Nothing extra to create, nothing extra to pay.',
  },
  {
    icon: FaArrowRightArrowLeft,
    title: 'Switch any time',
    body: 'Jump between discovery on Brags and deals on Shnoup without losing your place.',
  },
]

/** Screen 8 — Explore Shnoup Switcher. */
export function ExploreShnoupPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Explore Shnoup"
        subtitle="The offers half of the Brags ecosystem"
        crumbs={[{ label: 'Explore Shnoup' }]}
      />

      <section className="bg-navy-800 overflow-hidden rounded-xl px-6 py-8 text-white sm:px-10 sm:py-10">
        <p className="text-accent-400 text-[11px] font-bold tracking-wider uppercase">
          Brags ↔ Shnoup
        </p>
        <h2 className="mt-2 max-w-xl text-2xl font-extrabold sm:text-3xl">
          Brags finds it. Shnoup discounts it.
        </h2>
        <p className="mt-2 max-w-xl text-[13px] text-white/75">
          Shnoup is the companion platform where the same registered businesses publish their
          offers. Opening it uses the Shnoup app if you have it, and {SHNOUP_WEB_URL} if you do
          not.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={openShnoup}
            className="text-navy-900 flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[13px] font-bold transition hover:bg-slate-100"
          >
            <FaMobileScreenButton className="h-3.5 w-3.5" aria-hidden="true" />
            Open the Shnoup app
          </button>
          <a
            href={SHNOUP_WEB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-[13px] font-semibold text-white transition hover:bg-white/10"
          >
            <FaGlobe className="h-3.5 w-3.5" aria-hidden="true" />
            Open on the web
          </a>
        </div>

        <p className="mt-3 text-[11px] text-white/50">
          App link: <code>{SHNOUP_APP_SCHEME}</code> · Web fallback: {SHNOUP_WEB_URL}
        </p>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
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

        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {latestShnoupons.map((offer) => (
            <li
              key={offer.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
            >
              <div className="relative">
                <img
                  src={offer.imageUrl}
                  alt={offer.title}
                  loading="lazy"
                  className="aspect-[5/2] w-full object-cover"
                />
                <span className="bg-badge absolute bottom-2 left-3 rounded-full px-2.5 py-[3px] text-[10px] font-bold text-white">
                  {offer.discount}
                </span>
              </div>
              <div className="px-3 py-2.5">
                <h3 className="truncate text-[13px] font-bold text-slate-900">{offer.title}</h3>
                <p className="mt-0.5 text-[11px] text-slate-500">{offer.businessName}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
