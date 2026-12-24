import type { VideoItem } from '@/api/catalogue'
import type { GalleryItem, Listing, ListingDetail, PriceMode } from '@/types/catalogue'

/** Currency symbols the API is known to prefix prices with. */
const CURRENCY_BY_SYMBOL: Record<string, string> = {
  '£': 'GBP',
  $: 'USD',
  '€': 'EUR',
}

/**
 * The feed returns a pre-formatted price string ("£0.00", "From £25", "") rather
 * than a number, so it is parsed back into the card's numeric model. A zero or
 * missing price is hidden rather than shown as £0.00 (design feedback, item 6).
 */
function parsePrice(raw: string): { price?: number; priceMode: PriceMode; currency: string } {
  const text = raw.trim()
  const symbol = Object.keys(CURRENCY_BY_SYMBOL).find((s) => text.includes(s))
  const currency = symbol ? CURRENCY_BY_SYMBOL[symbol] : 'GBP'

  if (!text) return { priceMode: 'hidden', currency }
  if (/on\s+application|poa/i.test(text)) return { priceMode: 'on-application', currency }

  const amount = Number(text.replace(/[^0-9.]/g, ''))
  if (!Number.isFinite(amount) || amount <= 0) return { priceMode: 'hidden', currency }

  return {
    price: amount,
    priceMode: /^from\b/i.test(text) ? 'from' : 'fixed',
    currency,
  }
}

/**
 * Adapts a feed record to the `Listing` shape the existing cards and grids
 * render. Keeps the transport model out of the presentation components.
 */
export function videoToListing(item: VideoItem): Listing {
  const { price, priceMode, currency } = parsePrice(item.price)
  const isWebCard = item.is_web_card

  return {
    id: String(item.id),
    title: item.title || item.caption || 'Untitled listing',
    businessName: item.brand_name || item.brand || item.website_name || '',
    price,
    priceMode,
    currency,
    imageUrl: item.thumbnail_url || item.images[0] || '',
    videoUrl: item.video_url || undefined,
    hasVideo: Boolean(item.video_url),
    source: isWebCard ? 'web-card' : 'business',
    // Registered listings lead with Add to Basket; web cards hand the consumer
    // straight to the external site (design feedback, item 14).
    cta: isWebCard ? 'website' : 'shop',
    offer: item.shnoupon_code ? 'Shnoupon' : undefined,
    shnouponCode: item.shnoupon_code || undefined,
    subLabel: isWebCard
      ? item.website_name || item.website_domain || 'External website'
      : undefined,
  }
}

/** A neutral placeholder so a card without media still lays out correctly. */
const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="800" height="800" fill="%23e2e8f0"/></svg>',
  )

/**
 * Builds the gallery from the item's images, with the video — when there is
 * one — leading on its thumbnail. Always returns at least one entry, because
 * the detail panel reads `gallery[0]` when adding to the Basket.
 */
function buildGallery(item: VideoItem): GalleryItem[] {
  const gallery: GalleryItem[] = []

  if (item.video_url) {
    gallery.push({
      id: `${item.id}-video`,
      imageUrl: item.thumbnail_url || item.images[0] || PLACEHOLDER_IMAGE,
      videoUrl: item.video_url,
      isVideo: true,
    })
  }

  item.images.forEach((imageUrl, index) => {
    gallery.push({ id: `${item.id}-image-${index}`, imageUrl })
  })

  if (gallery.length === 0) {
    gallery.push({
      id: `${item.id}-placeholder`,
      imageUrl: item.thumbnail_url || PLACEHOLDER_IMAGE,
    })
  }

  return gallery
}

/** "Technology › Audio", skipping either half when the API omits it. */
function categoryLabel(item: VideoItem): string {
  return [item.category_name, item.child_category_name].filter(Boolean).join(' \u203a ')
}

/** Adapts a feed record to the detail model the listing page renders. */
export function videoToListingDetail(item: VideoItem): ListingDetail {
  const { price, priceMode, currency } = parsePrice(item.price)
  const businessName = item.brand_name || item.brand || item.website_name || ''

  return {
    id: String(item.id),
    title: item.title || item.caption || 'Untitled listing',
    businessName,
    // The feed exposes no separate business slug; the seller id addresses the
    // profile, falling back to the brand when a listing carries no seller.
    businessId: String(item.seller_id ?? item.brand_id ?? ''),
    price,
    priceMode,
    currency,
    gallery: buildGallery(item),
    // Stock, delivery and returns lines are deliberately empty — neither
    // platform handles fulfilment (design feedback, item 14).
    assurances: [],
    cta: item.is_web_card ? 'website' : 'shop',
    externalUrl: item.destination_link,
    description: item.description || item.caption || '',
    categoryLabel: categoryLabel(item),
    // The API supplies a code but no discount percentage, so the badge shows a
    // neutral label rather than inventing a figure.
    shnoupon: item.shnoupon_code
      ? {
          discount: 'Exclusive code',
          summary: businessName
            ? `An exclusive Shnoupon from ${businessName}.`
            : 'An exclusive Shnoupon on this listing.',
          code: item.shnoupon_code,
        }
      : undefined,
  }
}
