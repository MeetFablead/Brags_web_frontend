import { findCouponByCode, formatCouponValue, isCouponRedeemable } from '@/api/coupons'
import { PlatformShnoupons } from '@/components/catalogue/PlatformShnoupons'
import { PageHeader } from '@/components/layout/PageHeader'
import { GuestLoginPrompt } from '@/components/modals/GuestLoginPrompt'
import { cn } from '@/lib/cn'
import { videoToListing } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import {
  fetchBrowseVideos,
  selectBrowseVideos,
  selectBrowseVideosError,
  selectBrowseVideosStatus,
} from '@/store/catalogueSlice'
import { loadCoupons, selectCoupons } from '@/store/couponsSlice'
import type { Listing } from '@/types/catalogue'
import { useEffect, useMemo, useState } from 'react'
import { FaArrowUpRightFromSquare, FaCheck, FaCopy, FaLock } from 'react-icons/fa6'
import { Link } from 'react-router-dom'

/**
 * Offers are a slice of the feed rather than a list of their own, so this pulls
 * a generous page and keeps the records carrying a code.
 */
const FEED_PER_PAGE = 100

const ALL_CATEGORIES = 'All categories'

interface Offer {
  listing: Listing
  /** The feed's own category name, used for the filter chips. */
  category: string
  /** The flash over the image — the coupon's worth, or a neutral label. */
  discount: string
  /** The heading, leading with the discount when its value is known. */
  title: string
  /** The real code the business advertises. Gated behind sign-in. */
  code: string
  /** The business's own page for this product; may be absent. */
  externalUrl: string
}

/**
 * Screen 7 — Offers / Shnoupons.
 *
 * A Shnoupon is a discount code attached to a product, not a record of its
 * own, so every card here is a feed item that advertises a `shnoupon_code`.
 * The feed is public, which is what lets a guest browse the offers; what the
 * code is *worth* comes from `customer/coupons`, which needs a bearer token,
 * so guests see that an offer exists without seeing its value (brief §08).
 */
export function ShnouponsPage() {
  const dispatch = useAppDispatch()
  const signedIn = useAppSelector(selectIsAuthenticated)
  const videos = useAppSelector(selectBrowseVideos)
  const videosStatus = useAppSelector(selectBrowseVideosStatus)
  const videosError = useAppSelector(selectBrowseVideosError)
  const coupons = useAppSelector(selectCoupons)

  const [category, setCategory] = useState(ALL_CATEGORIES)
  const [gateOpen, setGateOpen] = useState(false)

  useEffect(() => {
    const promise = dispatch(fetchBrowseVideos({ page: 1, per_page: FEED_PER_PAGE }))
    return () => promise.abort()
  }, [dispatch])

  // Only a signed-in consumer has coupons, and only they may see the values.
  useEffect(() => {
    if (!signedIn) return
    const promise = dispatch(loadCoupons())
    return () => promise.abort()
  }, [dispatch, signedIn])

  const offers = useMemo<Offer[]>(
    () =>
      videos
        .filter((item) => item.shnoupon_code.trim().length > 0)
        .map((item) => {
          const listing = videoToListing(item)
          const coupon = findCouponByCode(coupons, item.shnoupon_code)
          const known = coupon !== undefined && isCouponRedeemable(coupon)
          // Without the coupon the worth is unknown; never invent a figure.
          const value = known ? formatCouponValue(coupon) : null

          return {
            listing,
            category: item.category_name?.trim() || 'Other',
            discount: (value ?? 'Shnoupon').toUpperCase(),
            title: value === null ? listing.title : `${value} ${listing.title}`,
            code: item.shnoupon_code.trim(),
            externalUrl: item.destination_link?.trim() || '',
          }
        }),
    [videos, coupons],
  )

  // Built from the offers actually on the page, so a chip never leads nowhere.
  const categories = useMemo(
    () => [ALL_CATEGORIES, ...[...new Set(offers.map((offer) => offer.category))].sort()],
    [offers],
  )

  // A refetch can retire the selected chip; fall back rather than show nothing.
  const activeCategory = categories.includes(category) ? category : ALL_CATEGORIES

  const visible =
    activeCategory === ALL_CATEGORIES
      ? offers
      : offers.filter((offer) => offer.category === activeCategory)

  const loading = videosStatus === 'loading'

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Shnoupons"
        subtitle={
          loading || videosError
            ? 'Exclusive codes and offers from registered businesses'
            : `${visible.length} exclusive codes and offers from registered businesses`
        }
        crumbs={[{ label: 'Shnoupons' }]}
      />

      {/* The platform's own offers, which are records in their own right. */}
      <PlatformShnoupons onRequireSignIn={() => setGateOpen(true)} />

      {videosError && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] font-medium text-red-700"
        >
          {videosError}{' '}
          <button
            type="button"
            onClick={() => {
              void dispatch(fetchBrowseVideos({ page: 1, per_page: FEED_PER_PAGE }))
            }}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </p>
      )}

      {/* One chip is no filter at all — hidden until the feed offers a choice. */}
      {categories.length > 1 && (
        <ul className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1">
          {categories.map((name) => (
            <li key={name}>
              <button
                type="button"
                onClick={() => setCategory(name)}
                aria-pressed={activeCategory === name}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap transition',
                  activeCategory === name
                    ? 'bg-navy-700 text-white'
                    : 'bg-tile text-navy-800 hover:bg-tile-hover',
                )}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      )}

      {loading && offers.length === 0 ? (
        <div aria-busy="true" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="animate-pulse overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
            >
              <div className="aspect-[5/2] w-full bg-slate-200" />
              <div className="space-y-2 px-3 py-3">
                <div className="h-3 w-3/4 rounded bg-slate-200" />
                <div className="h-2.5 w-1/3 rounded bg-slate-100" />
                <div className="h-7 w-full rounded-full bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
          <h2 className="text-navy-800 text-base font-bold">
            {activeCategory === ALL_CATEGORIES
              ? 'No Shnoupons just yet'
              : `No offers in ${activeCategory} yet`}
          </h2>
          <p className="mt-1 text-[13px] text-slate-500">
            {activeCategory === ALL_CATEGORIES
              ? 'New codes are added as businesses publish them — check back soon.'
              : 'Try another category — new Shnoupons are added every day.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((offer) => (
            <OfferCard
              key={offer.listing.id}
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
  const to = `/listing/${offer.listing.id}`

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
      <Link to={to} className="relative block">
        <img
          src={offer.listing.imageUrl}
          alt={offer.title}
          loading="lazy"
          className="aspect-[5/2] w-full object-cover"
        />
        <span className="bg-badge absolute bottom-2 left-3 rounded-full px-2.5 py-[3px] text-[10px] font-bold text-white">
          {offer.discount}
        </span>
      </Link>

      <div className="flex flex-1 flex-col px-3 py-3">
        <h2 className="text-[13px] font-bold text-slate-900">
          <Link to={to} className="hover:underline">
            {offer.title}
          </Link>
        </h2>
        <p className="mt-0.5 text-[11px] text-slate-500">{offer.listing.businessName}</p>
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
              {/* Only the business can redeem the code, so the link out is
                  only offered when the feed actually supplied one. */}
              {offer.externalUrl && (
                <a
                  href={offer.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-accent-500 hover:bg-accent-600 flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold text-white transition"
                >
                  <FaArrowUpRightFromSquare className="h-2.5 w-2.5" aria-hidden="true" />
                  Visit website
                </a>
              )}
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
