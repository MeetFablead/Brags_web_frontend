import { GuestLoginPrompt } from '@/components/modals/GuestLoginPrompt'
import { VideoPreviewModal } from '@/components/modals/VideoPreviewModal'
import { cn } from '@/lib/cn'
import { formatListingPrice } from '@/lib/videoListing'
import { useAppSelector } from '@/store'
import { useAddToBasket } from '@/hooks/useAddToBasket'
import { useToggleWishlist } from '@/hooks/useToggleWishlist'
import type { CallToAction, GuestGate, Listing } from '@/types/catalogue'
import { Check, ExternalLink, Globe, Heart, ImageOff, Play } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const CTA_LABEL: Record<CallToAction, string> = {
  shop: 'Add to Basket',
  book: 'Book Now',
  enquire: 'Enquire Now',
  website: 'View Website',
}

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

  const isWebCard = listing.source === 'web-card'
  const listingUrl = !isWebCard ? `/listing/${listing.id}` : null
  const priceInfo = formatListingPrice(listing, { compactDecimals: true })

  // Every call to action but "shop" hands the consumer to the business's own
  // site (brief §06), so it needs a real destination. Without one the card
  // offers nothing rather than a button that silently does nothing.
  const externalUrl = listing.cta === 'shop' ? undefined : listing.externalUrl
  const openExternal = () => {
    if (!externalUrl) return
    window.open(externalUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <>
      <article
        onClick={() => {
          if (listingUrl) navigate(listingUrl)
          else openExternal()
        }}
        className={cn(
          'group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white',
          'shadow-sm transition hover:shadow-md',
          (listingUrl || externalUrl) && 'cursor-pointer',
          className,
        )}
      >
        {/* Media */}
        <div className="relative aspect-square overflow-hidden bg-slate-100">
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
            <img
              src={listing.imageUrl}
              alt={listing.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          )}

          {/* The Shnoupon flash is opt-in — see `showShnouponBadge`. The code
              itself is never printed here; it is revealed in the Basket. */}
          {(listing.shnouponCode || (showShnouponBadge && listing.offer)) && (
            <div className="absolute bottom-2 left-2 flex flex-wrap gap-1">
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
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                title={`Open ${listing.subLabel ?? 'website'} in a new tab`}
                className="text-navy-800 absolute right-2 bottom-2 z-10 grid h-6 w-6 place-items-center rounded-md bg-white/90 shadow-sm transition hover:bg-white"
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
              {isWebCard ? (
                listing.title
              ) : (
                <Link
                  to={`/listing/${listing.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="hover:underline"
                >
                  {listing.title}
                </Link>
              )}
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
                priceInfo.isEnquire || listing.priceMode === 'on-application'
                  ? 'text-[12px] font-medium text-slate-500'
                  : 'text-[14px] font-extrabold text-slate-900',
              )}
            >
              {priceInfo.label}
            </p>
          )}

          {/* A listing is held in the Basket once, so once it is there the
            button offers the Basket rather than adding it again. */}
          <div className="mt-auto pt-2">
            {listing.cta === 'shop' && inBasket ? (
              <Link
                to="/basket"
                onClick={(e) => e.stopPropagation()}
                className="bg-tile text-navy-800 hover:bg-tile/70 flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition"
              >
                <Check className="h-3 w-3" aria-hidden="true" />
                Already in Basket
              </Link>
            ) : externalUrl ? (
              /*
               * A real anchor, not a button: the consumer can middle-click or
               * copy the destination, and it is obvious where it leads.
               */
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className={cn(
                  'flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-slate-900 transition',
                  isWebCard ? 'bg-website hover:bg-website-hover' : 'bg-basket hover:bg-basket-hover',
                )}
              >
                {CTA_LABEL[listing.cta]}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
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
                  'w-full rounded-full px-3 py-1.5 text-[11px] font-semibold text-slate-900 transition disabled:cursor-default disabled:opacity-70',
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
                className="flex w-full cursor-not-allowed items-center justify-center rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-400"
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
    </>
  )
}
