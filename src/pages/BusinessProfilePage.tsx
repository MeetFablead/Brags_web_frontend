import { ListingGrid } from '@/components/catalogue/ListingGrid'
import { PageHeader } from '@/components/layout/PageHeader'
import { GuestLoginPrompt } from '@/components/modals/GuestLoginPrompt'
import { ReportContentSheet } from '@/components/modals/ReportContentSheet'
import { latestShnoupons, listingsFor, localBusinesses } from '@/data/homeContent'
import { cn } from '@/lib/cn'
import { useAppDispatch, useAppSelector } from '@/store'
import { toggleSavedBusiness } from '@/store/savedBusinessesSlice'
import { Heart, Play } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  FaEnvelope,
  FaFlag,
  FaGlobe,
  FaLocationDot,
  FaLock,
  FaPhone,
  FaShareNodes,
  FaWhatsapp,
} from 'react-icons/fa6'

type Tab = 'listings' | 'media' | 'shnoupons'

const TABS: { id: Tab; label: string }[] = [
  { id: 'listings', label: 'Listings' },
  { id: 'media', label: 'Media' },
  { id: 'shnoupons', label: 'Shnoupons' },
]

/** Screen 6 — Public Business Profile. */
export function BusinessProfilePage() {
  const { id = '' } = useParams()
  const business = localBusinesses.find((item) => item.id === id)

  const dispatch = useAppDispatch()
  const signedIn = useAppSelector((state) => state.auth.user !== null)
  const savedBusinesses = useAppSelector((state) => state.savedBusinesses.items)

  const [tab, setTab] = useState<Tab>('listings')
  const [reportOpen, setReportOpen] = useState(false)
  const [gateOpen, setGateOpen] = useState(false)
  const [shared, setShared] = useState(false)

  if (!business) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-10">
        <PageHeader
          title="Business not found"
          crumbs={[{ label: 'Businesses', to: '/businesses' }]}
        />
        <Link
          to="/businesses"
          className="text-accent-600 text-[13px] font-semibold hover:underline"
        >
          Back to all businesses
        </Link>
      </div>
    )
  }

  const listings = listingsFor(business.id, 10)
  const saved = savedBusinesses.some((item) => item.id === business.id)

  const onSave = () => {
    if (signedIn) dispatch(toggleSavedBusiness(business))
    else setGateOpen(true)
  }

  const onShare = async () => {
    try {
      const url = window.location.href
      if (navigator.share) await navigator.share({ title: business.name, url })
      else await navigator.clipboard.writeText(url)
      setShared(true)
      window.setTimeout(() => setShared(false), 2000)
    } catch {
      // Share sheet dismissed.
    }
  }

  const onTabKeyDown = (index: number) => (event: React.KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const next = (index + (event.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length
    setTab(TABS[next].id)
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title={business.name}
        crumbs={[{ label: 'Local businesses', to: '/businesses' }, { label: business.name }]}
      />

      {/* Profile card */}
      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="ring-tile h-20 w-20 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-4">
            <img src={business.logoUrl} alt="" className="h-full w-full object-cover" />
          </div>

          <div className="flex-1">
            <h2 className="text-navy-800 text-lg font-extrabold">{business.name}</h2>
            <p className="mt-0.5 text-[13px] text-slate-500">{business.categoryLabel}</p>

            <p className="mt-2 max-w-xl text-[13px] text-slate-600">
              An independent business publishing products, services and experiences on Brags.
              Purchases, bookings and enquiries are completed on their own website.
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <FaLocationDot className="text-accent-500 h-3 w-3" aria-hidden="true" />
                {business.location} · serves the East Midlands
              </span>
            </div>

            {/* Contact actions */}
            <div className="mt-3 flex flex-wrap gap-2">
              <ContactAction icon={FaGlobe} label="Website Link" href="https://example.com" />
              <ContactAction icon={FaPhone} label="Call Now" href="tel:+441150000000" />
              <ContactAction icon={FaEnvelope} label="Email" href="mailto:hello@example.com" />
              <ContactAction icon={FaWhatsapp} label="WhatsApp" href="https://wa.me/441150000000" />
              <ContactAction icon={FaGlobe} label="View Reviews" href="https://example.com/reviews" />
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <a
              href="https://example.com"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-accent-500 hover:bg-accent-600 flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-bold text-white transition"
            >
              <FaGlobe className="h-3.5 w-3.5" aria-hidden="true" />
              Visit Website
            </a>

            <button
              type="button"
              onClick={onSave}
              aria-pressed={saved}
              aria-label={saved ? 'Unfollow this business' : 'Follow this business'}
              className={cn(
                'hover:border-accent-400 flex h-10 items-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold transition',
                saved
                  ? 'border-badge text-badge bg-pink-50/60'
                  : 'border-slate-300 text-slate-700',
              )}
            >
              <Heart className={cn('h-4 w-4', saved && 'fill-badge')} />
              {saved ? 'Following' : 'Follow'}
            </button>

            <button
              type="button"
              onClick={onShare}
              aria-label="Share this business"
              className="hover:border-accent-400 grid h-10 w-10 place-items-center rounded-full border border-slate-300 text-slate-500 transition"
            >
              <FaShareNodes className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setReportOpen(true)}
              aria-label="Report this business"
              className="grid h-10 w-10 place-items-center rounded-full border border-slate-300 text-slate-500 transition hover:border-red-300 hover:text-red-600"
            >
              <FaFlag className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {shared && (
          <p className="mt-3 text-[12px] font-semibold text-[#2fa84f]">Link copied to clipboard.</p>
        )}
      </section>

      {/* Tabs */}
      <div role="tablist" aria-label="Business sections" className="mb-4 flex gap-1 border-b border-slate-200">
        {TABS.map((item, index) => (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={tab === item.id}
            aria-controls={`panel-${item.id}`}
            id={`tab-${item.id}`}
            tabIndex={tab === item.id ? 0 : -1}
            onClick={() => setTab(item.id)}
            onKeyDown={onTabKeyDown(index)}
            className={cn(
              '-mb-px border-b-2 px-4 py-2.5 text-[13px] font-bold transition',
              tab === item.id
                ? 'border-accent-500 text-navy-800'
                : 'border-transparent text-slate-500 hover:text-slate-700',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'listings' && (
          <>
            <h3 className="text-navy-800 mb-3 text-[15px] font-extrabold">
              Published listings ({business.listingCount})
            </h3>
            <ListingGrid listings={listings} />
          </>
        )}

        {tab === 'media' && (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {listings.slice(0, 8).map((listing, index) => (
              <li
                key={listing.id}
                className="relative aspect-square overflow-hidden rounded-xl bg-slate-100"
              >
                <img
                  src={listing.imageUrl}
                  alt={listing.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                {index % 3 === 0 && (
                  <span className="absolute inset-0 grid place-items-center bg-black/25">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-black/65 text-white">
                      <Play className="h-4 w-4 translate-x-px fill-current" aria-hidden="true" />
                    </span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}

        {tab === 'shnoupons' && (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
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
                <div className="px-3 py-3">
                  <h3 className="text-[13px] font-bold text-slate-900">{offer.title}</h3>
                  <p className="mt-0.5 text-[11px] text-slate-500">{business.name}</p>
                  <Link
                    to="/shnoupons"
                    className="bg-navy-700 hover:bg-navy-800 mt-3 flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold text-white transition"
                  >
                    <FaLock className="h-2.5 w-2.5" aria-hidden="true" />
                    View offer
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ReportContentSheet
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        subject={business.name}
      />
      <GuestLoginPrompt
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        reason="save a business"
      />
    </div>
  )
}

function ContactAction({
  icon: Icon,
  label,
  href,
}: {
  icon: typeof FaGlobe
  label: string
  href: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="bg-tile text-navy-800 hover:bg-tile-hover flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold transition"
    >
      <Icon className="text-accent-500 h-3 w-3" aria-hidden="true" />
      {label}
    </a>
  )
}
