import { isGenericBrandName } from '@/api/brands'
import { destinationUrl, playbackUrl, type VideoItem } from '@/api/catalogue'
import { listingSlug } from '@/lib/bragTag'
import type {
  BusinessSummary,
  GalleryItem,
  Listing,
  ListingDetail,
  ListingSource,
  PriceMode,
} from '@/types/catalogue'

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
function parsePrice(raw: string | null | undefined): {
  price?: number
  priceMode: PriceMode
  currency: string
} {
  // `VideoItem` declares `price` as a required string, but the wishlist and
  // basket endpoints return leaner records that may omit it entirely. A
  // missing price is "hidden", exactly like an empty one.
  const text = (raw ?? '').trim()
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

export interface FormattedPrice {
  label: string
  isEnquire: boolean
}

/**
 * Formats a listing's price field for cards and detail pages.
 * Displays "Enquire" in the price slot when a registered listing has no price.
 */
export function formatListingPrice(
  listing: Pick<Listing, 'price' | 'priceMode' | 'currency'> & { source?: ListingSource },
  options: { compactDecimals?: boolean } = {},
): FormattedPrice {
  const { price, priceMode, currency, source } = listing
  const hasPrice = price !== undefined && price > 0 && priceMode !== 'hidden'

  if (source === 'web-card' && !hasPrice) {
    return { label: '', isEnquire: false }
  }
  if (priceMode === 'on-application') {
    return { label: 'Price on application', isEnquire: false }
  }
  if (!hasPrice) {
    return { label: 'Enquire', isEnquire: true }
  }

  const formatted = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    minimumFractionDigits: options.compactDecimals && Number.isInteger(price) ? 0 : 2,
  }).format(price)

  return {
    label: priceMode === 'from' ? `From ${formatted}` : formatted,
    isEnquire: false,
  }
}

/**
 * The detail route for a listing.
 *
 * A web card has no player, gallery or Basket, so it has its own screen; the
 * product page would render an empty shell for one. Use this anywhere a
 * listing is linked, because a saved item, a seller's own listings and the
 * search results can all contain either kind.
 */
export function listingHref(
  listing: Pick<Listing, 'id' | 'source'> & Partial<Pick<Listing, 'title' | 'bragTag'>>,
): string {
  const slug = listingSlug(listing.id, listing.title, listing.bragTag)
  if (listing.source === 'web-card') return `/web-card/${slug}`
  // A listing saved to the Basket or Wishlist before BragTags existed has no
  // tag on its persisted record; `listingSlug` falls back to the id, and the
  // detail page canonicalises the URL once the record loads.
  return `/listing/${slug}`
}

/** A neutral placeholder so a card without media still lays out correctly. */
export const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="800" height="800" fill="%23e2e8f0"/></svg>',
  )

/** Containers an <img> cannot decode, whatever the server's Content-Type says. */
const VIDEO_EXTENSIONS = /\.(avi|mp4|m4v|mov|wmv|flv|mkv|webm|ogv|3gp|mpe?g|ts)$/i

/**
 * Whether a URL can be used as an `<img src>`.
 *
 * ⚠ Staging sets `thumbnail_url` to the *video file itself* on video items —
 * id 7 returns a `.avi` for both `thumbnail_url` and `images[0]` — because no
 * poster frame is generated at upload. Pointing an `<img>` at that renders the
 * browser's broken-image icon, so known video containers are rejected here.
 *
 * Only *known* video extensions are rejected, not unknown ones: plenty of
 * valid CDN image URLs carry no extension at all.
 */
function isDisplayableImage(url: string | null | undefined): url is string {
  if (typeof url !== 'string') return false
  const trimmed = url.trim()
  if (trimmed === '') return false
  // Strip any query string or fragment before testing the extension.
  const path = trimmed.split(/[?#]/)[0]
  return !VIDEO_EXTENSIONS.test(path)
}

/**
 * The best still image for a card: the server's thumbnail when it really is
 * one, otherwise the first usable entry in `images`, otherwise a placeholder.
 */
function pickPosterImage(item: VideoItem): string {
  if (isDisplayableImage(item.thumbnail_url)) return item.thumbnail_url
  const usable = item.images?.find((url) => isDisplayableImage(url))
  return usable ?? PLACEHOLDER_IMAGE
}

/**
 * Every still the card can swipe through, the poster first.
 *
 * Deduplicated, because `thumbnail_url` is usually also the first entry of
 * `images` and a repeated frame reads as a broken carousel. Returns a single
 * entry when that is all there is; the card then skips the carousel entirely.
 */
function pickGalleryImages(item: VideoItem): string[] {
  const poster = pickPosterImage(item)
  const urls = poster === PLACEHOLDER_IMAGE ? [] : [poster]

  for (const url of item.images ?? []) {
    if (!isDisplayableImage(url)) continue
    const trimmed = url.trim()
    if (urls.includes(trimmed)) continue
    urls.push(trimmed)
  }

  return urls
}

/**
 * The video to draw a still from when the item has no usable image at all.
 *
 * Returns a URL only as a last resort: with no poster from the server, the
 * card loads the video's metadata and shows its first frame instead of a grey
 * rectangle. Whenever a real image exists this is `undefined`, so the common
 * path still costs one `<img>` and no video bytes.
 *
 * ⚠ This only helps for containers the browser can decode. An `.avi` fails
 * here exactly as it fails in the player, and the card falls back to the
 * placeholder underneath.
 */
function pickPosterVideo(item: VideoItem): string | undefined {
  if (pickPosterImage(item) !== PLACEHOLDER_IMAGE) return undefined

  const candidate =
    // The streaming endpoint serves ranges, so `preload="metadata"` fetches a
    // few KB rather than the head of the whole file.
    playbackUrl(item) ||
    item.thumbnail_url ||
    item.images?.find((url) => typeof url === 'string' && url.trim() !== '')

  return candidate && candidate.trim() !== '' ? candidate : undefined
}

/**
 * Whether a feed record carries a seller id.
 *
 * ⚠ This is *not* the same as "is a real listing". It once was — web cards
 * arrived with no seller — but the API now returns records flagged
 * `is_web_card: true` that also carry a `seller_id`, so this no longer
 * excludes them. Use it only to decide whether a seller id is available to
 * address; to keep web cards out of product rows use
 * {@link isRegisteredListing}.
 */
export function hasSeller(item: Pick<VideoItem, 'seller_id'>): boolean {
  return typeof item.seller_id === 'number' && item.seller_id > 0
}

/**
 * Whether a record is a listing published by a business on the platform.
 *
 * Excludes external web cards — a site scraped for discovery — which belong
 * in search results but not in the product rows, the Shnoupon row or the
 * businesses row. Trusts the server's own `is_web_card` flag rather than
 * inferring it from a missing seller.
 */
export function isRegisteredListing(item: Pick<VideoItem, 'seller_id' | 'is_web_card'>): boolean {
  return item.is_web_card !== true && hasSeller(item)
}

/**
 * Collects the businesses behind a page of the feed, newest listing first.
 *
 * The API exposes no businesses endpoint, so they are gathered from the
 * listings themselves: one entry per seller, carrying the details the feed
 * does give — name, logo, category and location. `listingCount` is how many of
 * that seller's listings are in the page that was fetched, not their total.
 */
export function feedToBusinesses(items: VideoItem[]): BusinessSummary[] {
  const businesses = new Map<string, BusinessSummary>()

  for (const item of items) {
    if (!hasSeller(item)) continue

    const id = String(item.seller_id)
    const name = item.brand_name || item.brand
    if (!name || isGenericBrandName(name)) continue

    const existing = businesses.get(id)
    if (existing) {
      existing.listingCount += 1
      // Later listings fill in anything the first one left blank.
      if (!existing.categoryLabel) existing.categoryLabel = item.category_name || ''
      if (!existing.location) existing.location = item.location || ''
      if (!existing.logoUrl) existing.logoUrl = item.seller_avatar || item.avatar_url || ''
      continue
    }

    businesses.set(id, {
      id,
      name,
      categoryLabel: item.category_name || '',
      location: item.location || '',
      logoUrl: item.seller_avatar || item.avatar_url || '',
      listingCount: 1,
    })
  }

  return [...businesses.values()]
}

/**
 * The generic artwork the API returns for *every* external result.
 *
 * ⚠ This is not a picture of the product: `thumbnail_url`, `avatar_url` and
 * `images[0]` on a web card are all the same globe icon. Stretched to fill a
 * card it reads as a broken or enormous image, so it is treated as "no image"
 * and the card draws a link preview instead.
 */
const GENERIC_WEB_CARD_ICON = /\/images\/web_card_icon\.png$/i

function isGenericArtwork(url: string): boolean {
  return GENERIC_WEB_CARD_ICON.test(url.split(/[?#]/)[0])
}

/**
 * The site a web card came from, e.g. "nike.com".
 *
 * Prefers the API's own `website_domain`, falling back to the host of
 * `destination_link` when it is missing.
 */
function sourceDomainOf(item: VideoItem): string | undefined {
  const domain = item.website_domain?.trim()
  if (domain) return domain.replace(/^www\./i, '')

  const link = item.destination_link?.trim()
  if (!link) return undefined
  try {
    return new URL(link).hostname.replace(/^www\./i, '')
  } catch {
    return undefined
  }
}

/**
 * The id that addresses the publisher's public profile.
 *
 * A brand is the storefront and is what the profile route takes; the seller id
 * is the fallback for records the feed has not labelled with a brand. A web
 * card has neither, so it links nowhere.
 */
function profileId(item: VideoItem): string | undefined {
  const label = item.brand_name || item.brand
  if (typeof item.brand_id === 'number' && item.brand_id > 0 && !isGenericBrandName(label)) {
    return String(item.brand_id)
  }
  if (hasSeller(item)) return String(item.seller_id)
  return undefined
}

/**
 * Adapts a feed record to the `Listing` shape the existing cards and grids
 * render. Keeps the transport model out of the presentation components.
 */
export function videoToListing(item: VideoItem): Listing {
  const { price, priceMode, currency } = parsePrice(item.price)
  const isWebCard = item.is_web_card
  const poster = pickPosterImage(item)
  const domain = sourceDomainOf(item)

  return {
    id: String(item.id),
    title: item.title || item.caption || 'Untitled listing',
    businessName: item.brand_name || item.brand || item.website_name || '',
    businessId: profileId(item),
    price,
    priceMode,
    currency,
    imageUrl: poster,
    imageUrls: pickGalleryImages(item),
    posterVideoUrl: pickPosterVideo(item),
    videoUrl: playbackUrl(item) || undefined,
    hasVideo: Boolean(playbackUrl(item)),
    source: isWebCard ? 'web-card' : 'business',
    // Registered listings lead with Add to Basket; web cards hand the consumer
    // straight to the external site (design feedback, item 14).
    cta: isWebCard ? 'website' : 'shop',
    offer: item.shnoupon_badge?.trim() || (item.shnoupon_code ? 'SHNOUPON Available' : undefined),
    shnouponCode: item.shnoupon_code || undefined,
    // Where a non-`shop` call to action sends the consumer. Without this the
    // card's "View Website" button has nothing to open.
    externalUrl: destinationUrl(item),
    // `website_name` is often just the product title repeated, which would
    // print the heading twice; the domain is the one fact a web card adds.
    subLabel: isWebCard ? domain || item.website_name?.trim() || 'External website' : undefined,
    sourceDomain: isWebCard ? domain : undefined,
    imageIsPlaceholder: poster === PLACEHOLDER_IMAGE || isGenericArtwork(poster),
    // Business-published web cards are listings too (brief item 29) and the
    // backend tags them, so they carry a BragTag like any other record.
    bragTag: item.brags_tag?.trim() || undefined,
  }
}

/**
 * Builds the gallery from the item's images, with the video — when there is
 * one — leading on its thumbnail. Always returns at least one entry, because
 * the detail panel reads `gallery[0]` when adding to the Basket.
 */
function buildGallery(item: VideoItem): GalleryItem[] {
  const gallery: GalleryItem[] = []

  const stream = playbackUrl(item)
  if (stream) {
    gallery.push({
      id: `${item.id}-video`,
      imageUrl: pickPosterImage(item),
      posterVideoUrl: pickPosterVideo(item),
      videoUrl: stream,
      isVideo: true,
    })
  }

  // The video file often appears in `images` too; it is not a gallery still.
  // Guarded for the same reason as the price: not every endpoint sends
  // `images`, and `.filter` on undefined throws.
  ;(item.images ?? []).filter(isDisplayableImage).forEach((imageUrl, index) => {
    gallery.push({ id: `${item.id}-image-${index}`, imageUrl })
  })

  if (gallery.length === 0) {
    gallery.push({
      id: `${item.id}-placeholder`,
      imageUrl: pickPosterImage(item),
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
    businessId: profileId(item) ?? '',
    price,
    priceMode,
    currency,
    gallery: buildGallery(item),
    // Stock, delivery and returns lines are deliberately empty — neither
    // platform handles fulfilment (design feedback, item 14).
    assurances: [],
    cta: item.is_web_card ? 'website' : 'shop',
    externalUrl: destinationUrl(item) ?? '',
    phone: (item.phone || item.phone_number || item.telephone)?.trim() || undefined,
    // `has_whatsapp` is the server's own guard: a number may be stored
    // without the business having enabled WhatsApp contact.
    whatsappUrl: item.has_whatsapp ? item.whatsapp_url?.trim() || undefined : undefined,
    reviewsUrl: item.product_reviews_link?.trim() || undefined,
    description: item.description || item.caption || '',
    detailedDescription: item.detailed_description?.trim() || undefined,
    bragTag: item.brags_tag?.trim() || undefined,
    categoryLabel: categoryLabel(item),
    // The API supplies a code but no discount percentage, so the badge shows a
    // neutral label rather than inventing a figure.
    shnoupon: item.shnoupon_code
      ? {
          discount: item.shnoupon_badge?.trim() || 'SHNOUPON Available',
          summary: businessName
            ? `An exclusive Shnoupon from ${businessName}.`
            : 'An exclusive Shnoupon on this listing.',
          code: item.shnoupon_code,
        }
      : undefined,
  }
}
