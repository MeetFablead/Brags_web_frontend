import { AskWynListingWidget } from '@/components/catalogue/AskWynListingWidget'
import { DetailedDescription } from '@/components/catalogue/DetailedDescription'
import { ListingComments } from '@/components/catalogue/ListingComments'
import { ListingGallery } from '@/components/catalogue/ListingGallery'
import { GuestLoginPrompt } from '@/components/modals/GuestLoginPrompt'
import { ReportContentSheet } from '@/components/modals/ReportContentSheet'
import { useAddToBasket } from '@/hooks/useAddToBasket'
import { useToggleWishlist } from '@/hooks/useToggleWishlist'
import { cn } from '@/lib/cn'
import { formatListingPrice } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectBasketError } from '@/store/basketSlice'
import { selectSiteConfig } from '@/store/cmsSlice'
import { markPurchased } from '@/store/purchasedSlice'
import { selectWishlistError } from '@/store/wishlistSlice'
import type { CallToAction, GuestGate, Listing, ListingDetail } from '@/types/catalogue'
import { Check, Heart } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FaArrowUpRightFromSquare,
  FaCalendarCheck,
  FaCheck,
  FaCopy,
  FaEnvelope,
  FaFlag,
  FaGlobe,
  FaLock,
  FaPhone,
  FaShareNodes,
  FaStar,
  FaTag,
  FaWhatsapp,
} from 'react-icons/fa6'

const CTA_COPY: Record<CallToAction, { label: string; icon: typeof FaGlobe }> = {
  shop: { label: 'Shop Now', icon: FaArrowUpRightFromSquare },
  book: { label: 'Book Now', icon: FaCalendarCheck },
  enquire: { label: 'Enquire Now', icon: FaEnvelope },
  website: { label: 'Visit Website', icon: FaGlobe },
}

/** Flatten a detail record into the shape the Basket and Wishlist store. */
function asListing(detail: ListingDetail): Listing {
  return {
    id: detail.id,
    title: detail.title,
    businessName: detail.businessName,
    price: detail.price,
    priceMode: detail.priceMode,
    currency: detail.currency,
    imageUrl: detail.gallery[0].imageUrl,
    hasVideo: detail.gallery.some((item) => item.isVideo),
    source: 'business',
    cta: detail.cta,
    offer: detail.discount,
  }
}

const DEFAULT_LISTING_DISCLAIMER =
  'Brags and Shnoup are discovery platforms operated by Brags & Partners Ltd. All purchases, bookings and agreements are made directly with the relevant third-party business. Brags & Partners Ltd is not responsible for third-party products, services, listing accuracy, pricing, availability or the fulfilment of transactions. Please verify all details directly with the relevant business before proceeding.'

export function ListingDetailPanel({ listing }: { listing: ListingDetail }) {
  const dispatch = useAppDispatch()
  const siteConfig = useAppSelector(selectSiteConfig)
  const listingDisclaimer =
    siteConfig?.listing_disclaimer?.trim() || DEFAULT_LISTING_DISCLAIMER
  const signedIn = useAppSelector((state) => state.auth.user !== null)
  const inBasket = useAppSelector((state) =>
    state.basket.items.some((i) => i.listing.id === listing.id),
  )
  const saved = useAppSelector((state) => state.wishlist.items.some((i) => i.id === listing.id))
  const purchased = useAppSelector((state) =>
    state.purchased.items.some((i) => i.listing.id === listing.id),
  )

  const [codeRevealed, setCodeRevealed] = useState(false)
  const [codeCopied, setCodeCopied] = useState(false)
  const [shared, setShared] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [gate, setGate] = useState<GuestGate | null>(null)

  const { add, addingId } = useAddToBasket()
  const { toggle, savingId } = useToggleWishlist()
  const basketError = useAppSelector(selectBasketError)
  const adding = addingId === listing.id
  const saving = savingId === listing.id
  const wishlistError = useAppSelector(selectWishlistError)

  const cta = CTA_COPY[listing.cta]
  const CtaIcon = cta.icon
  const priceInfo = formatListingPrice(listing)

  // Businesses sometimes paste the short description into the long field too;
  // rendering it twice reads as a bug, so the second copy is dropped.
  const shortBody = listing.description?.trim() ?? ''
  const longBody = listing.detailedDescription?.trim() ?? ''
  const detailedBody = longBody && longBody !== shortBody ? longBody : ''

  /** Runs `action` when signed in, otherwise opens the guest prompt. */
  const guarded = (reason: GuestGate, action: () => void) => () => {
    if (signedIn) action()
    else setGate(reason)
  }

  const onShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: listing.title, url })
      else await navigator.clipboard.writeText(url)
      setShared(true)
      window.setTimeout(() => setShared(false), 2000)
    } catch {
      // The user dismissed the share sheet — nothing to do.
    }
  }

  const onCopyCode = async () => {
    if (!listing.shnoupon) return
    try {
      await navigator.clipboard.writeText(listing.shnoupon.code)
      setCodeCopied(true)
      window.setTimeout(() => setCodeCopied(false), 2000)
    } catch {
      // Clipboard unavailable; the code is on screen to copy by hand.
    }
  }

  return (
    <section className="bg-tile rounded-2xl border border-slate-200 p-4 sm:p-5">
      <h2 className="text-navy-800 mb-4 text-base font-extrabold sm:text-lg">
        Listing page &ndash; example
      </h2>

      <div className="grid items-start gap-6 rounded-xl bg-white p-4 lg:grid-cols-2 lg:gap-8 lg:p-6">
        <div className="flex flex-col gap-4">
          <ListingGallery gallery={listing.gallery} title={listing.title} />
          <p className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-[11px] leading-relaxed text-slate-500">
            {listingDisclaimer}
          </p>
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
            {listing.categoryLabel}
          </p>

          <div className="mt-1 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl leading-tight font-extrabold text-slate-900 sm:text-2xl">
                {listing.title}
              </h1>
              <p className="mt-1 text-[13px] text-slate-500">
                By{' '}
                <Link
                  to={`/business/${listing.businessId}`}
                  className="text-accent-600 font-semibold hover:underline"
                >
                  {listing.businessName}
                </Link>
              </p>
            </div>

            <button
              type="button"
              onClick={guarded('save items to your Wishlist', () => toggle(asListing(listing)))}
              aria-pressed={saved}
              aria-busy={saving}
              disabled={saving}
              aria-label={saved ? 'Remove from Wishlist' : 'Save to Wishlist'}
              className="hover:text-navy-800 shrink-0 rounded-full p-1 text-slate-400 transition disabled:opacity-50"
            >
              <Heart
                className={cn(
                  'h-6 w-6',
                  saved && 'fill-navy-800 text-navy-800',
                  saving && 'animate-pulse',
                )}
              />
            </button>
          </div>

          <p
            className={cn(
              'mt-3',
              priceInfo.isEnquire || listing.priceMode === 'on-application'
                ? 'text-base font-semibold text-slate-600'
                : 'text-2xl font-extrabold text-slate-900',
            )}
          >
            {priceInfo.label}
          </p>

          {listing.discount && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="bg-badge rounded-full px-3 py-1 text-[12px] font-bold text-white">
                {listing.discount}
              </span>
              {listing.discountNote && (
                <span className="text-navy-800 rounded-full bg-[#cfe6f7] px-3 py-1 text-[12px] font-semibold">
                  {listing.discountNote}
                </span>
              )}
            </div>
          )}

          {/* Shnoupon reveal banner */}
          {listing.shnoupon && (
            <div className="bg-tile mt-4 rounded-xl p-4">
              <div className="flex items-start gap-2.5">
                <span className="text-badge grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white">
                  <FaTag className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-navy-800 text-[13px] font-extrabold">
                    Shnoupon · {listing.shnoupon.discount}
                  </p>
                  <p className="mt-0.5 text-[12px] text-slate-600">{listing.shnoupon.summary}</p>
                </div>
              </div>

              {codeRevealed ? (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <code className="text-navy-900 flex-1 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-center text-[14px] font-extrabold tracking-wider">
                    {listing.shnoupon.code}
                  </code>
                  <button
                    type="button"
                    onClick={onCopyCode}
                    className="bg-navy-700 hover:bg-navy-800 flex items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-bold text-white transition"
                  >
                    {codeCopied ? (
                      <FaCheck className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <FaCopy className="h-3 w-3" aria-hidden="true" />
                    )}
                    {codeCopied ? 'Copied' : 'Copy code'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={guarded('reveal a Shnoupon code', () => setCodeRevealed(true))}
                  className="bg-navy-700 hover:bg-navy-800 mt-3 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-[12px] font-bold text-white transition"
                >
                  <FaLock className="h-3 w-3" aria-hidden="true" />
                  {signedIn ? 'Reveal code' : 'Sign in to reveal code'}
                </button>
              )}
            </div>
          )}

          {/*
            Both bodies show on the Brags detail page: the short description
            (what the cards and Shnoup keep) sits directly under the price, and
            the business's optional long-form copy follows under its own
            heading. The long copy is skipped when it only repeats the short.
          */}
          {shortBody && (
            <p className="mt-3.5 text-[13px] leading-relaxed text-slate-600">{shortBody}</p>
          )}

          {detailedBody && <DetailedDescription text={detailedBody} />}

          {listing.bragTag && (
            <p className="mt-3 text-[11px] text-slate-400">
              BragTag{' '}
              <span className="font-semibold tracking-wide text-slate-500">{listing.bragTag}</span>
            </p>
          )}

          <AskWynListingWidget listing={listing} />

          {(basketError ?? wishlistError) && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
            >
              {basketError ?? wishlistError}
            </p>
          )}

          {/* Primary actions: Add to Wishlist (LEFT) + Add to Basket (RIGHT) */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={guarded('save items to your Wishlist', () => toggle(asListing(listing)))}
              disabled={saving}
              aria-busy={saving}
              className="border-navy-800 text-navy-800 hover:bg-tile flex h-11 items-center justify-center gap-1.5 rounded-full border bg-white px-3 text-[12px] font-bold transition disabled:cursor-default disabled:opacity-70 min-[400px]:text-[13px] sm:gap-2 sm:px-6 sm:text-[14px]"
            >
              <Heart className={cn('h-4 w-4 shrink-0', saved && 'fill-navy-800 text-navy-800')} />
              <span>{saving ? 'Saving...' : saved ? 'Saved to Wishlist' : 'Add to Wishlist'}</span>
            </button>

            {/* A listing is held in the Basket once; once it is there this
                leads to the Basket rather than adding it again. */}
            {inBasket ? (
              <Link
                to="/basket"
                className="bg-tile text-navy-800 hover:bg-tile/70 flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[12px] font-bold transition min-[400px]:text-[13px] sm:gap-2 sm:px-6 sm:text-[14px]"
              >
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Already in Basket</span>
              </Link>
            ) : (
              <button
                type="button"
                disabled={adding}
                aria-busy={adding}
                onClick={guarded('add items to your Basket', () => {
                  void add(asListing(listing))
                })}
                className="bg-basket hover:bg-basket-hover h-11 rounded-full px-3 text-[12px] font-bold text-slate-900 transition disabled:cursor-default disabled:opacity-70 min-[400px]:text-[13px] sm:px-6 sm:text-[14px]"
              >
                {adding ? 'Adding...' : 'Add to Basket'}
              </button>
            )}
          </div>

          {/* Guarded: `destination_link` is "" on plenty of records, and an
            anchor with no href is a dead control. */}
          {inBasket && listing.externalUrl?.trim() && (
            <a
              href={listing.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-website hover:bg-website-hover text-navy-900 mt-3 flex h-11 items-center justify-center gap-2 rounded-full text-[14px] font-bold transition"
            >
              <CtaIcon className="h-3.5 w-3.5" aria-hidden="true" />
              View &amp; Buy
            </a>
          )}

          {(listing.phone || listing.whatsappUrl || listing.reviewsUrl) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {listing.phone && (
                <a
                  href={`tel:${listing.phone.replace(/[^\d+]/g, '')}`}
                  className="bg-tile text-navy-800 hover:bg-tile-hover flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold transition"
                >
                  <FaPhone className="text-accent-500 h-3 w-3" aria-hidden="true" />
                  Call Now
                </a>
              )}
              {listing.whatsappUrl && (
                <a
                  href={listing.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-tile text-navy-800 hover:bg-tile-hover flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold transition"
                >
                  <FaWhatsapp className="text-accent-500 h-3.5 w-3.5" aria-hidden="true" />
                  WhatsApp
                </a>
              )}
              {listing.reviewsUrl && (
                <a
                  href={listing.reviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-tile text-navy-800 hover:bg-tile-hover flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold transition"
                >
                  <FaStar className="text-accent-500 h-3 w-3" aria-hidden="true" />
                  View Reviews
                </a>
              )}
            </div>
          )}
          <p className="mt-2.5 text-center text-[11px] text-slate-500">
            You will be taken to {listing.businessName}&rsquo;s own website to complete this.
          </p>

          {/* Mark purchased, share and report */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              disabled={purchased}
              onClick={guarded('record a purchase', () =>
                dispatch(markPurchased(asListing(listing))),
              )}
              className="hover:border-accent-400 flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-[12px] font-semibold text-slate-700 transition disabled:cursor-default disabled:border-slate-200 disabled:text-slate-400"
            >
              <FaCheck className="h-3 w-3" aria-hidden="true" />
              {purchased ? 'Marked as purchased' : 'Mark purchased'}
            </button>

            <button
              type="button"
              onClick={onShare}
              className="hover:border-accent-400 flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-[12px] font-semibold text-slate-700 transition"
            >
              <FaShareNodes className="h-3 w-3" aria-hidden="true" />
              {shared ? 'Link copied' : 'Share'}
            </button>

            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="ml-auto flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-[12px] font-semibold text-slate-500 transition hover:border-red-300 hover:text-red-600"
            >
              <FaFlag className="h-3 w-3" aria-hidden="true" />
              Report
            </button>
          </div>
        </div>
      </div>

      <ListingComments
        listingId={listing.id}
        onRequireAuth={() => setGate('save items to your Wishlist')}
        onReport={() => setReportOpen(true)}
      />

      <ReportContentSheet
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        subject={listing.title}
        target={{ kind: 'listing', id: listing.id }}
      />
      <GuestLoginPrompt
        open={gate !== null}
        onClose={() => setGate(null)}
        reason={gate ?? 'save items to your Wishlist'}
      />
    </section>
  )
}
