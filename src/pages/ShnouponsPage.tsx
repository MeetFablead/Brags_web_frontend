import { PageHeader } from '@/components/layout/PageHeader'
import { GuestLoginPrompt } from '@/components/modals/GuestLoginPrompt'
import { categoryTiles, latestShnoupons, type ShnouponCardData } from '@/data/homeContent'
import { cn } from '@/lib/cn'
import { useAppSelector } from '@/store'
import { useState } from 'react'
import { FaArrowUpRightFromSquare, FaCheck, FaCopy, FaLock } from 'react-icons/fa6'

interface Offer extends ShnouponCardData {
  category: string
  code: string
}

/** Offers are browsable by guests; codes stay hidden until sign-in (brief §08). */
const offers: Offer[] = [...latestShnoupons, ...latestShnoupons].map((offer, index) => ({
  ...offer,
  id: `${offer.id}-${index}`,
  category: categoryTiles[index % categoryTiles.length].name,
  code: `BRAGS${offer.discount.replace(/\D/g, '') || '10'}${String(index + 1).padStart(2, '0')}`,
}))

const CATEGORIES = ['All categories', ...categoryTiles.map((tile) => tile.name)]

/** Screen 7 — Offers / Shnoupons. */
export function ShnouponsPage() {
  const [category, setCategory] = useState(CATEGORIES[0])
  const [gateOpen, setGateOpen] = useState(false)
  const signedIn = useAppSelector((state) => state.auth.user !== null)

  const visible =
    category === CATEGORIES[0] ? offers : offers.filter((offer) => offer.category === category)

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Shnoupons"
        subtitle={`${visible.length} exclusive codes and offers from registered businesses`}
        crumbs={[{ label: 'Shnoupons' }]}
      />

      <ul className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((name) => (
          <li key={name}>
            <button
              type="button"
              onClick={() => setCategory(name)}
              aria-pressed={category === name}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap transition',
                category === name
                  ? 'bg-navy-700 text-white'
                  : 'bg-tile text-navy-800 hover:bg-tile-hover',
              )}
            >
              {name}
            </button>
          </li>
        ))}
      </ul>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
          <h2 className="text-navy-800 text-base font-bold">No offers in {category} yet</h2>
          <p className="mt-1 text-[13px] text-slate-500">
            Try another category — new Shnoupons are added every day.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              signedIn={signedIn}
              onGate={() => setGateOpen(true)}
            />
          ))}
        </div>
      )}

      <GuestLoginPrompt
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        reason="reveal a Shnoupon code"
      />
    </div>
  )
}

function OfferCard({
  offer,
  signedIn,
  onGate,
}: {
  offer: Offer
  signedIn: boolean
  onGate: () => void
}) {
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(offer.code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard unavailable; the code is on screen.
    }
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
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

      <div className="flex flex-1 flex-col px-3 py-3">
        <h2 className="text-[13px] font-bold text-slate-900">{offer.title}</h2>
        <p className="mt-0.5 text-[11px] text-slate-500">{offer.businessName}</p>
        <p className="text-accent-600 mt-0.5 text-[10px] font-semibold">{offer.category}</p>

        <div className="mt-3 space-y-2">
          {revealed ? (
            <>
              <code className="text-navy-900 block rounded-lg border border-dashed border-slate-300 bg-white px-2 py-1.5 text-center text-[12px] font-extrabold tracking-wider">
                {offer.code}
              </code>
              <button
                type="button"
                onClick={onCopy}
                className="bg-navy-700 hover:bg-navy-800 flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold text-white transition"
              >
                {copied ? (
                  <FaCheck className="h-2.5 w-2.5" aria-hidden="true" />
                ) : (
                  <FaCopy className="h-2.5 w-2.5" aria-hidden="true" />
                )}
                {copied ? 'Copied' : 'Copy code'}
              </button>
              <a
                href="https://example.com"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-accent-500 hover:bg-accent-600 flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold text-white transition"
              >
                <FaArrowUpRightFromSquare className="h-2.5 w-2.5" aria-hidden="true" />
                Visit website
              </a>
            </>
          ) : (
            <button
              type="button"
              onClick={() => (signedIn ? setRevealed(true) : onGate())}
              className="bg-navy-700 hover:bg-navy-800 flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold text-white transition"
            >
              <FaLock className="h-2.5 w-2.5" aria-hidden="true" />
              {signedIn ? 'Reveal code' : 'Sign in to reveal code'}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
