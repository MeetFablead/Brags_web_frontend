/**
 * UI-only domain types for the Brags front end.
 *
 * These mirror the content model described in the project brief (listings,
 * business profiles, offers, web cards) but carry no transport concerns —
 * nothing here is fetched. Mock fixtures live in `src/data`.
 */

/** How a listing's price should be presented (brief §08, "Pricing options"). */
export type PriceMode = 'fixed' | 'from' | 'on-application' | 'hidden'

/** External call to action appropriate to the listing (brief §08). */
export type CallToAction = 'shop' | 'book' | 'enquire' | 'website'

/**
 * A listing is either registered business content or an AI-discovered external
 * web card. The brief requires the two to be visually distinguishable.
 */
export type ListingSource = 'business' | 'web-card'

export interface Listing {
  id: string
  title: string
  /** The publisher behind the listing, as the feed names them. */
  businessName: string
  /**
   * The seller who published it, which addresses their public profile. Absent
   * on web cards, which have no seller behind them.
   */
  businessId?: string
  /** Absent for `on-application` and `hidden` price modes. */
  price?: number
  priceMode: PriceMode
  currency: string
  imageUrl: string
  /**
   * Every usable still for the item, `imageUrl` first. The card swipes through
   * these and shows a "2/40" counter; with one entry it renders a plain image,
   * so a feed that sends a single thumbnail costs nothing extra.
   */
  imageUrls?: string[]
  /**
   * Set only when the item has no usable still image: the card draws its first
   * frame from this video instead of showing the grey placeholder.
   */
  posterVideoUrl?: string
  /** Optional video stream URL when `hasVideo` is true. */
  videoUrl?: string
  /** Shows a play affordance over the thumbnail when true. */
  hasVideo: boolean
  source: ListingSource
  cta: CallToAction
  /** Short offer flash, e.g. "20% off". */
  offer?: string
  /**
   * The discount code this product advertises, if any. Matches a `code` from
   * `customer/coupons` — the only real link between a product and a coupon.
   */
  shnouponCode?: string
  /** Sub-label used by web cards in place of a price, e.g. "Official website". */
  subLabel?: string
  /**
   * Where a non-`shop` call to action sends the consumer: the business's own
   * page for this product. Absent when the feed supplied no destination, in
   * which case the card must not offer the action at all.
   */
  externalUrl?: string
  /**
   * The source site for a web card, e.g. "nike.com". Shown in place of a
   * business name, which an external result does not have.
   */
  sourceDomain?: string
  /**
   * True when `imageUrl` is a stand-in rather than a picture of the item — a
   * grey placeholder, or the generic icon the API returns for every web card.
   * The card draws a link preview instead of stretching it to fill the tile.
   */
  imageIsPlaceholder?: boolean
  /**
   * The listing's permanent platform-wide reference, e.g. `BR000139`, used in
   * its public URL. Absent on web cards and on records the backend has not
   * tagged, in which case the id addresses the listing instead.
   */
  bragTag?: string
}

/** A single image or video in a listing's gallery. */
export interface GalleryItem {
  id: string
  imageUrl: string
  /** Same last-resort still as `Listing.posterVideoUrl`. */
  posterVideoUrl?: string
  /** Optional video stream URL when `isVideo` is true. */
  videoUrl?: string
  /** Renders a play affordance and marks the item as a video thumbnail. */
  isVideo?: boolean
}

export interface ListingDetail {
  id: string
  title: string
  businessName: string
  /** Links the tappable business name through to its public profile. */
  businessId: string
  /** Absent for `on-application` and `hidden` price modes. */
  price?: number
  priceMode: PriceMode
  currency: string
  gallery: GalleryItem[]
  /** Short discount flash, e.g. "20% OFF". */
  discount?: string
  /** Qualifier shown beside the discount, e.g. "with a Shnoupon". */
  discountNote?: string
  /** Reassurance lines shown with green ticks. */
  assurances: string[]
  /** Which external action the listing offers. */
  cta: CallToAction
  /** The business's own site, opened by the external CTA. */
  externalUrl: string
  /**
   * Ways to reach the business directly about this listing. Each is omitted
   * when the business published nothing for it — none is guaranteed, and
   * `externalUrl` itself is now optional on the publishing side.
   *
   * `phone` is a bare number; the caller builds the `tel:` target.
   * `whatsappUrl` is a ready-made `https://wa.me/...` link.
   */
  phone?: string
  whatsappUrl?: string
  reviewsUrl?: string
  description: string
  /**
   * The optional long-form body the business writes in the Business Centre
   * (brief item 32), supporting paragraphs, headings and bullets. Shown under
   * the short `description`; absent on most records.
   */
  detailedDescription?: string
  /** See `Listing.bragTag`. */
  bragTag?: string
  categoryLabel: string
  /** Offer attached to the listing; the code is hidden until sign-in. */
  shnoupon?: { discount: string; summary: string; code: string }
}

export interface BusinessSummary {
  id: string
  name: string
  categoryLabel: string
  location: string
  logoUrl: string
  listingCount: number
}

/** Why a guest is being asked to sign in, so the prompt can be specific. */
export type GuestGate =
  | 'reveal a Shnoupon code'
  | 'add items to your Basket'
  | 'save items to your Wishlist'
  | 'use your Basket'
  | 'record a purchase'
  | 'save a business'
