import granWyn from '@/assets/story/brags-gran-wyn.jpg'
import grandadIan from '@/assets/story/brags-grandad-ian.jpg'
import shopInterior from '@/assets/story/brags-shop-interior.jpg'
import shopfront from '@/assets/story/brags-shopfront.jpg'
import { PageHeader } from '@/components/layout/PageHeader'
import { ArrowRight, Award } from 'lucide-react'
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

          {/* Centred: the photo column is taller than this text, so aligning
            to the top would leave a block of empty navy beneath it. */}
          <div className="order-2 flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12 lg:order-1">
            <p className="text-accent-400 text-[12px] font-bold tracking-[0.18em] uppercase">
              The Brags Story
            </p>
            <h2 className="mt-2.5 text-[28px] leading-tight font-extrabold sm:text-[40px]">
              Our family beginnings.
            </h2>
            <p className="mt-5 text-[16px] leading-relaxed text-white/85 sm:text-[17px]">
              The Brags story began over 25 years ago with a family-run shop in Nottingham, owned by
              Ian and Wyn, the grandparents of our founder, Alex Shelton.
            </p>
            <p className="mt-4 text-[16px] leading-relaxed text-white/85 sm:text-[17px]">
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
      <section className="relative isolate mt-8 overflow-hidden rounded-[28px] shadow-lg">
        {/* Warm cream on the side the words sit, cool blue on the side the
          photograph does — the two halves of the story, old and new. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-gradient-to-r from-[#fdf2df] via-[#fbfcfe] to-[#dde8f6]"
        />

        {/* Ribbons and specks, drawn rather than imported so they scale with
          the card and cost no request. Purely decorative. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
        >
          <g fill="none" stroke="#ffffff" strokeLinecap="round">
            <path d="M560 470C740 330 880 400 1260 170" strokeWidth="2.5" strokeOpacity="0.9" />
            <path d="M650 500C830 360 970 420 1300 220" strokeWidth="1.5" strokeOpacity="0.55" />
            <path d="M470 440C680 300 840 330 1180 90" strokeWidth="1.5" strokeOpacity="0.4" />
            <circle cx="1140" cy="30" r="135" strokeWidth="2" strokeOpacity="0.45" />
            <circle cx="880" cy="415" r="90" strokeWidth="1.5" strokeOpacity="0.35" />
          </g>
          <g fill="#e3b85c" fillOpacity="0.85">
            <circle cx="952" cy="300" r="4.5" />
            <circle cx="1128" cy="372" r="3.5" />
            <circle cx="868" cy="112" r="3" />
            <circle cx="1196" cy="196" r="2.5" />
          </g>
          <g fill="#ffffff">
            <circle cx="1034" cy="188" r="3" />
            <circle cx="792" cy="352" r="2.5" />
          </g>
        </svg>

        <div className="flex flex-col gap-10 px-6 py-10 sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:gap-14">
          {/* Capped for a readable line length, but not centred: the text is
            left-aligned, so a centred column just opens a gap down its left. */}
          <div className="max-w-2xl flex-1">
            <p className="text-[16px] leading-relaxed text-slate-700">
              Today, Brags brings together businesses of all shapes and sizes, helping people
              discover products, services, experiences and opportunities, both locally and around
              the world.
            </p>
            <p className="mt-4 text-[16px] leading-relaxed text-slate-700">
              Together with Shnoup, we’re creating a new way to discover, shop and connect with
              businesses, whilst keeping the spirit of our family beginnings at the heart of
              everything we do.
            </p>

            <p className="text-navy-800 mt-8 text-[21px] leading-snug font-extrabold sm:text-[25px]">
              A familiar name. A new generation. Endless possibilities.
            </p>
            <p className="text-accent-600 mt-2 text-[17px] font-bold">
              Brags. Find anything. Anywhere.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                to="/categories"
                className="from-accent-500 to-accent-600 shadow-accent-500/35 ring-accent-400/40 inline-flex items-center gap-2 rounded-full bg-gradient-to-b px-6 py-3 text-[14px] font-bold text-white shadow-lg ring-1 transition hover:brightness-110"
              >
                Start discovering
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/businesses"
                className="text-navy-800 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-[14px] font-semibold shadow-sm transition hover:bg-slate-50"
              >
                Browse local businesses
              </Link>
            </div>
          </div>

          {/* Mounted like a print in an album: the gilt border and the badge
            are what make a busy, low-contrast snapshot read as a keepsake
            rather than a stray image. Hidden below lg, where it would push
            the copy off the fold. */}
          <figure className="relative hidden shrink-0 lg:block">
            <div className="rounded-[22px] bg-gradient-to-br from-[#f3dfb4] via-[#fcf8ef] to-[#edd9a8] p-2.5 shadow-2xl ring-1 ring-amber-200/70">
              <img
                src={shopInterior}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="h-[300px] w-[400px] rounded-[16px] object-cover"
              />
            </div>

            <figcaption className="absolute top-6 left-6 inline-flex items-center gap-2 rounded-full bg-white/95 py-2 pr-4 pl-3 text-[13px] font-semibold text-slate-700 shadow-md backdrop-blur-sm">
              <Award className="h-4 w-4 text-amber-500" aria-hidden="true" />
              Est. Family Heritage
            </figcaption>
          </figure>
        </div>
      </section>
    </div>
  )
}
