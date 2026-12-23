import { PageHeader } from '@/components/layout/PageHeader'
import { ArrowRight, HeartHandshake, Sparkles, Store } from 'lucide-react'
import { Link } from 'react-router-dom'

const PILLARS = [
  {
    icon: HeartHandshake,
    title: 'Family beginnings',
    description:
      'Brags started as a family-run idea with a simple goal: make it effortless to discover great products, services, experiences, and independent businesses without getting lost in endless tabs.',
  },
  {
    icon: Store,
    title: 'Supporting real businesses',
    description:
      'We never sit between you and the business. Every purchase, booking, and enquiry goes directly to the business’s own website, helping local and national brands grow on their own terms.',
  },
  {
    icon: Sparkles,
    title: 'Brags + Shnoup together',
    description:
      'Brags helps you find anything, anywhere. Shnoup brings you exclusive offers and Shnoupons from those same businesses — all powered by one free account.',
  },
]

export function OurStoryPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Our Story"
        subtitle="From family beginnings to a smarter way to discover"
        crumbs={[{ label: 'Our Story' }]}
      />

      <section className="bg-navy-800 overflow-hidden rounded-2xl px-6 py-8 text-white sm:px-10 sm:py-12">
        <p className="text-accent-400 text-[11px] font-bold tracking-wider uppercase">
          The Brags Story
        </p>
        <h2 className="mt-2 max-w-2xl text-2xl leading-tight font-extrabold sm:text-3xl">
          Built by a family, designed for everyday discovery.
        </h2>
        <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-white/80">
          What began around the kitchen table as a shared frustration with cluttered directories and
          hard-to-find local gems grew into Brags — a single place where consumers can search, save,
          and connect directly with businesses locally, nationally, and worldwide.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/categories"
            className="bg-accent-500 hover:bg-accent-600 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-bold text-white transition"
          >
            Start discovering
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/businesses"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-white/10"
          >
            Browse local businesses
          </Link>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {PILLARS.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <span className="bg-tile text-accent-500 mb-4 grid h-11 w-11 place-items-center rounded-xl">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="text-navy-800 text-[15px] font-extrabold">{title}</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-600">{description}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
