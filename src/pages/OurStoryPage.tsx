import granWyn from '@/assets/story/brags-gran-wyn.jpg'
import grandadIan from '@/assets/story/brags-grandad-ian.jpg'
import shopInterior from '@/assets/story/brags-shop-interior.jpg'
import shopfront from '@/assets/story/brags-shopfront.jpg'
import { PageHeader } from '@/components/layout/PageHeader'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const GALLERY = [
  { src: grandadIan, caption: 'Alex’s Grandad, Ian, inside the shop.' },
  { src: granWyn, caption: 'Alex’s Gran, Wyn, behind the counter.' },
  { src: shopInterior, caption: 'Inside the original Brags shop.' },
]

export function OurStoryPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Our Story"
        subtitle="Our family beginnings"
        crumbs={[{ label: 'Our Story' }]}
      />

      {/* Hero: the original shopfront alongside the opening of the story */}
      <section className="bg-navy-800 overflow-hidden rounded-2xl text-white">
        <div className="grid gap-0 lg:grid-cols-2">
          <figure className="relative order-1 lg:order-2">
            <img
              src={shopfront}
              alt="The original Brags shopfront in Nottingham, with BRAGS signage above two display windows."
              className="h-64 w-full object-cover sm:h-80 lg:h-full"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-5 pt-10 pb-4 text-[12px] font-medium text-white/90">
              The original Brags shopfront in Nottingham.
            </figcaption>
          </figure>

          <div className="order-2 px-6 py-8 sm:px-10 sm:py-12 lg:order-1">
            <p className="text-accent-400 text-[11px] font-bold tracking-[0.18em] uppercase">
              The Brags Story
            </p>
            <h2 className="mt-2 text-2xl leading-tight font-extrabold sm:text-[32px]">
              Our family beginnings.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-white/85">
              The Brags story began over 25 years ago with a family-run shop in Nottingham, owned by
              Ian and Wyn, the grandparents of our founder, Alex Shelton.
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-white/85">
              In 2024, Alex brought the Brags name back to life, honouring his Gran and Grandad’s
              legacy whilst reimagining it for a digital world.
            </p>
          </div>
        </div>
      </section>

      {/* The family photographs */}
      <section className="mt-8" aria-label="Original family photographs">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {GALLERY.map(({ src, caption }) => (
            <figure
              key={caption}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="bg-slate-100">
                <img
                  src={src}
                  alt={caption}
                  loading="lazy"
                  className="h-60 w-full object-cover sm:h-64"
                />
              </div>
              <figcaption className="px-4 py-3 text-[13px] font-medium text-slate-600">
                {caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* The rest of the story */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-8 shadow-sm sm:px-10 sm:py-10">
        <div className="mx-auto max-w-3xl">
          <p className="text-[15px] leading-relaxed text-slate-700">
            Today, Brags brings together businesses of all shapes and sizes, helping people discover
            products, services, experiences and opportunities, both locally and around the world.
          </p>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-700">
            Together with Shnoup, we’re creating a new way to discover, shop and connect with
            businesses, whilst keeping the spirit of our family beginnings at the heart of everything
            we do.
          </p>

          <p className="text-navy-800 mt-8 text-[18px] leading-snug font-extrabold sm:text-[20px]">
            A familiar name. A new generation. Endless possibilities.
          </p>
          <p className="text-accent-600 mt-2 text-[16px] font-bold">
            Brags. Find anything. Anywhere.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/categories"
              className="bg-accent-500 hover:bg-accent-600 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-bold text-white transition"
            >
              Start discovering
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/businesses"
              className="text-navy-800 inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-[13px] font-semibold transition hover:bg-slate-50"
            >
              Browse local businesses
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
