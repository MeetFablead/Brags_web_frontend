import { GuestLoginPrompt } from '@/components/modals/GuestLoginPrompt'
import { ShnouponAlertDialog } from '@/components/modals/ShnouponAlertDialog'
import { VideoPreviewModal } from '@/components/modals/VideoPreviewModal'
import { useIsAppViewport } from '@/hooks/useIsAppViewport'
import { cn } from '@/lib/cn'
import { formatListingPrice, listingHref } from '@/lib/videoListing'
import { useAppSelector } from '@/store'
import { useAddToBasket } from '@/hooks/useAddToBasket'
import { useToggleWishlist } from '@/hooks/useToggleWishlist'
import type { CallToAction, GuestGate, Listing } from '@/types/catalogue'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  Heart,
  ImageOff,
  Play,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const CTA_LABEL: Record<CallToAction, string> = {
  shop: 'Add to Basket',
  book: 'Book Now',
  enquire: 'Enquire Now',
  website: 'View Website',
}

/** Below this, a horizontal drag is a tap or a vertical scroll, not a swipe. */
const SWIPE_THRESHOLD_PX = 40

interface ListingCardProps {
  listing: Listing
  className?: string
  /**
   * Opt-in SHNOUPON flash over the image. Off everywhere by default: the
   * discovery rows (Featured, category grids, search) must not advertise a
   * code. Only a seller's own profile turns it on for their Listings tab.
   */
  showShnouponBadge?: boolean
}

export function ListingCard({ listing, className, showShnouponBadge = false }: ListingCardProps) {
  const navigate = useNavigate()
  const { add, addingId } = useAddToBasket()
  const { toggle, savingId } = useToggleWishlist()
  const adding = addingId === listing.id
  const saving = savingId === listing.id
  const saved = useAppSelector((state) => state.wishlist.items.some((i) => i.id === listing.id))
  const inBasket = useAppSelector((state) =>
    state.basket.items.some((i) => i.listing.id === listing.id),
  )
  const [videoOpen, setVideoOpen] = useState(false)
  const [gate, setGate] = useState<GuestGate | null>(null)
  const [shnouponOpen, setShnouponOpen] = useState(false)

  /*
   * The app's *appearance* is gated so the website's cards keep looking
   * exactly as they did. Where each card leads is not gated: both now open
   * the same detail screen.
   */
  const isApp = useIsAppViewport()

  const isWebCard = listing.source === 'web-card'
  /*
   * Each kind has its own detail screen at both widths. A web card has no
   * player, gallery or Basket, so it goes to `/web-card/:id` rather than the
   * product page. Opening the external site is left to the card's own button,
   * which is the one control that promises to leave Brags.
   */
  const listingUrl = listingHref(listing)
  const priceInfo = formatListingPrice(listing, { compactDecimals: true })

  // Every call to action but "shop" hands the consumer to the business's own
  // site (brief §06), so it needs a real destination. Without one the card
  // offers nothing rather than a button that silently does nothing.
  const externalUrl = listing.cta === 'shop' ? undefined : listing.externalUrl

  /*
   * A card carrying a Shnoupon stops once on the way out: the code can only be
   * used at the external checkout, and once the tab has changed there is no way
   * back to it. This holds wherever the card is shown and whatever kind it is —
   * a consumer who leaves without the code has lost the discount either way.
   * Cards without a Shnoupon, and "shop" cards that stay on Brags, leave
   * immediately.
   */
  const gatedByShnoupon = Boolean(listing.shnouponCode) && Boolean(externalUrl)

  // Swipeable media. `imageUrls` leads with `imageUrl`, so index 0 is the
  // poster and a feed that sent one image never enters the carousel path.
  const images = listing.imageUrls?.length ? listing.imageUrls : [listing.imageUrl]
  const [imageIndex, setImageIndex] = useState(0)
  const swipeStartX = useRef<number | null>(null)
  // App-only: the website's cards have always shown a single still.
  const showCarousel =
    isApp && images.length > 1 && !listing.imageIsPlaceholder && !listing.posterVideoUrl

  const step = (delta: number) => {
    setImageIndex((current) => {
      const next = current + delta
      if (next < 0) return images.length - 1
      if (next >= images.length) return 0
      return next
    })
  }

  return (
    <>
      <article
        onClick={() => navigate(listingUrl)}
        className={cn(
          'group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200',
          'shadow-sm transition hover:shadow-md',
          // In the app a web card is tinted, so a link out is distinguishable
          // from stock a business holds. The website leaves every card white.
          isWebCard ? 'max-lg:bg-website-bg bg-white' : 'bg-white',
          'cursor-pointer',
          className,
        )}
      >
        {/* Media */}
        <div
          className="relative aspect-square overflow-hidden bg-slate-100"
          onPointerDown={(e) => {
            if (!showCarousel) return
            swipeStartX.current = e.clientX
          }}
          onPointerUp={(e) => {
            if (!showCarousel || swipeStartX.current === null) return
            const travelled = e.clientX - swipeStartX.current
            swipeStartX.current = null
            if (Math.abs(travelled) < SWIPE_THRESHOLD_PX) return
            // A real swipe must not also open the listing underneath.
            e.stopPropagation()
            step(travelled < 0 ? 1 : -1)
          }}
        >
          {listing.posterVideoUrl ? (
            /*
             * No still image came back for this item, so the first frame of the
             * video stands in. `preload="metadata"` fetches only the header, and
             * the `#t=0.1` fragment seeks past any black leading frame. The grey
             * placeholder sits behind it, so an undecodable file (an .avi, say)
             * degrades to the same thing it would have shown anyway.
             */
            <>
              <img
                src={listing.imageUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <video
                src={`${listing.posterVideoUrl}#t=0.1`}
                preload="metadata"
                muted
                playsInline
                aria-label={listing.title}
                className="relative h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </>
          ) : listing.imageIsPlaceholder ? (
            /*
             * No real artwork: every web card ships the same globe icon, and a
             * missing image yields a grey square. Either one stretched to fill
             * the tile reads as broken, so a link preview is drawn instead —
             * the source domain is the useful fact an external result carries.
             */
            <div className="bg-tile flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
              <span className="text-navy-800 grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm">
                {isWebCard ? (
                  <Globe className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <ImageOff className="h-5 w-5" aria-hidden="true" />
                )}
              </span>
              {listing.sourceDomain ? (
                <span className="text-navy-800 line-clamp-1 text-[12px] font-bold">
                  {listing.sourceDomain}
                </span>
              ) : (
                <span className="text-[11px] font-medium text-slate-500">
                  {isWebCard ? 'External website' : 'No image available'}
                </span>
              )}
              <span className="sr-only">{listing.title}</span>
            </div>
          ) : (
            /*
             * One <img> per still, slid under the frame. They are laid out in a
             * flex track rather than cross-faded so a drag feels like the app's
             * PageView, and only the first is eager — the rest are off-screen.
             */
            <div
              className="flex h-full w-full transition-transform duration-300 ease-out"
              style={{ transform: `translateX(-${imageIndex * 100}%)` }}
            >
              {images.map((url, index) => (
                <img
                  key={`${url}-${index}`}
                  src={url}
                  alt={index === 0 ? listing.title : ''}
                  aria-hidden={index === 0 ? undefined : true}
                  loading={index === 0 ? 'lazy' : undefined}
                  draggable={false}
                  className="h-full w-full shrink-0 object-cover"
                />
              ))}
            </div>
          )}

          {showCarousel && (
            <>
              {/* Counter, as in the app: "2/40". */}
              <span className="pointer-events-none absolute bottom-2 left-2 z-10 rounded-full bg-black/60 px-2 py-[3px] text-[10px] font-bold text-white tabular-nums backdrop-blur-sm">
                {imageIndex + 1}/{images.length}
              </span>

              {/* Arrows are a desktop affordance only: on a touch screen the
                  swipe is the control, and the arrows would cover the image. */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  step(-1)
                }}
                aria-label={`Previous image of ${listing.title}`}
                className="text-navy-800 absolute top-1/2 left-1.5 z-10 hidden h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-white/90 opacity-0 shadow-sm transition group-hover:opacity-100 hover:bg-white lg:grid"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  step(1)
                }}
                aria-label={`Next image of ${listing.title}`}
                className="text-navy-800 absolute top-1/2 right-1.5 z-10 hidden h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-white/90 opacity-0 shadow-sm transition group-hover:opacity-100 hover:bg-white lg:grid"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}

          {/* The Shnoupon flash is opt-in — see `showShnouponBadge`. The code
              itself is never printed here; it is revealed in the Basket. */}
          {(listing.shnouponCode || (showShnouponBadge && listing.offer)) && (
            <div className="absolute left-2 z-10 flex flex-wrap gap-1 max-lg:top-2 lg:bottom-2">
              {listing.shnouponCode && (
                <span className="bg-badge rounded-full px-2.5 py-[3px] text-[10px] font-extrabold tracking-wide text-white uppercase shadow-sm">
                  SHNOUPON Available
                </span>
              )}
              {listing.offer && listing.offer !== 'SHNOUPON Available' && (
                <span className="bg-navy-800 rounded-full px-2 py-[3px] text-[10px] font-bold text-white shadow-sm">
                  {listing.offer}
                </span>
              )}
            </div>
          )}

          {/* Only the Wishlist state is otherwise laid over the image; basket
              state is told by the card's own controls below it. */}
          {saved && (
            <span className="bg-accent-500 absolute top-2 right-2 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm">
              Saved
            </span>
          )}

          {/* AI-discovered external content is marked so it stays distinguishable
            from registered business content (brief §05). */}
          {isWebCard &&
            (externalUrl ? (
              /*
               * An anchor whenever it can be, so the destination is copyable —
               * but a card with a Shnoupon must show the code first, and only a
               * button can intercept that without breaking middle-click.
               */
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.stopPropagation()
                  if (!gatedByShnoupon) return
                  e.preventDefault()
                  setShnouponOpen(true)
                }}
                title={`Open ${listing.subLabel ?? 'website'} in a new tab`}
                className="text-navy-800 absolute right-2 bottom-2 z-10 grid place-items-center rounded-md bg-white/90 shadow-sm transition hover:bg-white max-lg:h-7 max-lg:w-7 max-lg:bg-white lg:h-6 lg:w-6"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">Open {listing.title} on its website</span>
              </a>
            ) : (
              <span
                className="text-navy-800 absolute right-2 bottom-2 z-10 grid h-6 w-6 place-items-center rounded-md bg-white/90 shadow-sm"
                title="External website"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">External website</span>
              </span>
            ))}

          {listing.hasVideo && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setVideoOpen(true)
              }}
              aria-label={`Play video for ${listing.title}`}
              className="absolute top-1/2 left-1/2 z-10 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white backdrop-blur-sm transition hover:scale-105 hover:bg-black/75"
            >
              <Play className="h-4 w-4 translate-x-px fill-current" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Body: Title -> Business/Brand -> Price ("Enquire" when omitted) -> Action */}
        <div className="flex flex-1 flex-col gap-1 px-3 pt-2.5 pb-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 text-[14px] leading-snug font-bold text-slate-900">
              <Link
                to={listingUrl}
                onClick={(e) => e.stopPropagation()}
                className="hover:underline"
              >
                {listing.title}
              </Link>
            </h3>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                if (!toggle(listing)) setGate('save items to your Wishlist')
              }}
              aria-pressed={saved}
              aria-busy={saving}
              disabled={saving}
              aria-label={
                saved
                  ? `Remove ${listing.title} from Wishlist`
                  : `Save ${listing.title} to Wishlist`
              }
              className="hover:text-navy-800 -mt-0.5 shrink-0 rounded-full p-0.5 text-slate-400 transition disabled:opacity-50"
            >
              <Heart
                className={cn(
                  'h-4 w-4',
                  saved && 'fill-navy-800 text-navy-800',
                  saving && 'animate-pulse',
                )}
              />
            </button>
          </div>

          {/* The publisher, which opens their profile. A web card has no seller
              behind it: the API repeats the product title in `brand_name`, so
              printing it here would show the heading twice. The source site is
              shown instead — the one fact an external result actually adds. */}
          {isWebCard ? (
            (listing.sourceDomain ?? listing.subLabel) && (
              <p className="flex items-center gap-1 text-[12px] text-slate-500">
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="line-clamp-1">{listing.sourceDomain ?? listing.subLabel}</span>
              </p>
            )
          ) : listing.businessId ? (
            <p className="text-[12px] text-slate-500">
              <Link
                to={`/business/${listing.businessId}`}
                onClick={(e) => e.stopPropagation()}
                className="hover:text-accent-600 line-clamp-1 font-medium hover:underline"
              >
                {listing.businessName}
              </Link>
            </p>
          ) : (
            <p className="line-clamp-1 text-[12px] font-medium text-slate-500">
              {listing.businessName}
            </p>
          )}

          {priceInfo.label && (
            <p
              className={cn(
                'leading-tight',
                /*
                 * In the app "Enquire" is set in accent blue, because it
                 * stands in for a price rather than describing one, and the
                 * price itself is larger. The website keeps its own muted
                 * caption and 14px price.
                 */
                priceInfo.isEnquire
                  ? 'max-lg:text-accent-600 text-[12px] font-medium text-slate-500 max-lg:text-[13px] max-lg:font-bold'
                  : listing.priceMode === 'on-application'
                    ? 'text-[12px] font-medium text-slate-500'
                    : 'max-lg:text-navy-800 text-[14px] font-extrabold text-slate-900 max-lg:text-[15px]',
              )}
            >
              {priceInfo.label}
            </p>
          )}

          {/* A listing is held in the Basket once, so once it is there the
            button offers the Basket rather than adding it again. */}
          <div className="mt-auto pt-2">
            {listing.cta === 'shop' && inBasket ? (
              /* The app turns this green and says "In Basket"; the website
                 keeps its tile-grey "Already in Basket". */
              <Link
                to="/basket"
                onClick={(e) => e.stopPropagation()}
                className={cn(
                  'flex w-full items-center justify-center gap-1.5 rounded-full px-3 transition',
                  isApp
                    ? 'bg-success py-2 text-[12px] font-bold text-white hover:brightness-95'
                    : 'bg-tile text-navy-800 hover:bg-tile/70 py-1.5 text-[11px] font-semibold',
                )}
              >
                {isApp ? (
                  <>
                    In Basket
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <Check className="h-3 w-3" aria-hidden="true" />
                    Already in Basket
                  </>
                )}
              </Link>
            ) : externalUrl ? (
              /*
               * A real anchor, not a button: the consumer can middle-click or
               * copy the destination, and it is obvious where it leads. A
               * Shnoupon card cancels the navigation and shows the code first.
               */
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.stopPropagation()
                  if (!gatedByShnoupon) return
                  e.preventDefault()
                  setShnouponOpen(true)
                }}
                className={cn(
                  'flex w-full items-center justify-center gap-1.5 rounded-full px-3 font-semibold transition',
                  'py-1.5 text-[11px] max-lg:py-2 max-lg:text-[12px] max-lg:font-bold',
                  isWebCard
                    ? 'bg-website hover:bg-website-hover max-lg:text-navy-800 text-slate-900'
                    : 'bg-basket hover:bg-basket-hover text-slate-900',
                )}
              >
                {CTA_LABEL[listing.cta]}
                <ExternalLink className="h-3 w-3 max-lg:h-3.5 max-lg:w-3.5" aria-hidden="true" />
              </a>
            ) : listing.cta === 'shop' ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  if (!add(listing)) setGate('add items to your Basket')
                }}
                disabled={adding}
                aria-busy={adding}
                className={cn(
                  'w-full rounded-full px-3 text-slate-900 transition disabled:cursor-default disabled:opacity-70',
                  'py-1.5 text-[11px] font-semibold max-lg:py-2 max-lg:text-[12px] max-lg:font-bold',
                  'bg-basket hover:bg-basket-hover',
                )}
              >
                {adding ? 'Adding...' : CTA_LABEL[listing.cta]}
              </button>
            ) : (
              /*
               * No destination came back for this card, so the action is shown
               * as unavailable rather than as a button that does nothing.
               */
              <span
                className="flex w-full cursor-not-allowed items-center justify-center rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-400 max-lg:py-2 max-lg:text-[12px]"
                title="This listing has no website link"
              >
                Link unavailable
              </span>
            )}
          </div>
        </div>
      </article>

      <VideoPreviewModal
        open={videoOpen}
        onClose={() => setVideoOpen(false)}
        title={listing.title}
        posterUrl={listing.imageUrl}
        videoUrl={listing.videoUrl}
        businessName={listing.businessName}
        listingUrl={listingUrl}
      />

      <GuestLoginPrompt
        open={gate !== null}
        onClose={() => setGate(null)}
        reason={gate ?? 'save items to your Wishlist'}
      />

      {gatedByShnoupon && externalUrl && listing.shnouponCode && (
        <ShnouponAlertDialog
          open={shnouponOpen}
          onClose={() => setShnouponOpen(false)}
          code={listing.shnouponCode}
          /* The feed sends a code but not always a figure, so the badge text
             stands in rather than inventing a percentage. */
          discount={
            listing.offer && listing.offer !== 'SHNOUPON Available'
              ? listing.offer
              : 'Shnoupon available'
          }
          summary={
            listing.businessName ? `An exclusive Shnoupon from ${listing.businessName}.` : undefined
          }
          websiteUrl={externalUrl}
        />
      )}
    </>
  )
}
