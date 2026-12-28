import {
  CollectionToolbar,
  type ListingSortOption,
  type PriceRangeOption,
} from '@/components/catalogue/CollectionToolbar'
import { ListingGrid } from '@/components/catalogue/ListingGrid'
import { filterAndSortListings } from '@/lib/filterListings'
import { ShnouponCard } from '@/components/catalogue/ShnouponCard'
import { SeoHead } from '@/components/common/SeoHead'
import { PageHeader } from '@/components/layout/PageHeader'
import { GuestLoginPrompt } from '@/components/modals/GuestLoginPrompt'
import type { VideoItem } from '@/api/catalogue'
import { isGenericBrandName, sellerDisplayName } from '@/api/brands'
import { cn } from '@/lib/cn'
import { feedToShnouponEntries } from '@/lib/shnouponEntries'
import { PLACEHOLDER_IMAGE, listingHref, videoToListing } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  clearFollowError,
  loadBrandProfile,
  loadBrandSeller,
  loadBrands,
  loadFollowedBrands,
  selectBrandProfile,
  selectBrandSellerStatus,
  selectBrands,
  selectFollowBusy,
  selectFollowError,
  selectFollowedBrands,
  toggleFollowBrand,
} from '@/store/brandsSlice'
import {
  fetchBrandVideos,
  fetchBusinessFeed,
  selectBrandVideos,
  selectBrandVideosStatus,
  selectBusinessVideos,
  selectBusinessVideosStatus,
} from '@/store/catalogueSlice'
import { isBroadLocation, selectSelectedLocation } from '@/store/locationSlice'
import { loadCoupons, selectCoupons } from '@/store/couponsSlice'
import { toggleSavedBusiness } from '@/store/savedBusinessesSlice'
import type { BusinessSummary } from '@/types/catalogue'
import { Heart, Loader2, Play } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  FaCircleCheck,
  FaFlag,
  FaGlobe,
  FaLocationDot,
  FaPhone,
  FaShareNodes,
  FaStar,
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
  const dispatch = useAppDispatch()
  const signedIn = useAppSelector((state) => state.auth.user !== null)
  const savedBusinesses = useAppSelector((state) => state.savedBusinesses.items)
  const feed = useAppSelector(selectBusinessVideos)
  const feedStatus = useAppSelector(selectBusinessVideosStatus)

  const brands = useAppSelector(selectBrands)
  const brandProfile = useAppSelector(selectBrandProfile(id))
  const brandVideos = useAppSelector(selectBrandVideos(id))
  const brandVideosStatus = useAppSelector(selectBrandVideosStatus(id))
  const followedBrands = useAppSelector(selectFollowedBrands)
  const followBusy = useAppSelector(selectFollowBusy(id))
  const followError = useAppSelector(selectFollowError)
  const seller = useAppSelector((state) => state.brands.sellers[id])
  const sellerStatus = useAppSelector(selectBrandSellerStatus(id))
  const coupons = useAppSelector(selectCoupons)

  // The profile is addressed by brand id. Load the brand record, seller
  // record (which also includes published listings), and filtered brand feed.
  useEffect(() => {
    const promise = dispatch(fetchBusinessFeed())
    return () => promise.abort()
  }, [dispatch])

  useEffect(() => {
    if (brands.length > 0) return
    const promise = dispatch(loadBrands({ page: 1 }))
    return () => promise.abort()
  }, [dispatch, brands.length])

  useEffect(() => {
    if (!id) return
    dispatch(clearFollowError())
    const sellerReq = dispatch(loadBrandSeller(id))
    const brandReq = dispatch(loadBrandProfile(id))
    const videosReq = dispatch(fetchBrandVideos(id))
    return () => {
      sellerReq.abort()
      brandReq.abort()
      videosReq.abort()
    }
  }, [dispatch, id])

  // Only a signed-in customer has a wallet / followed brands list.
  useEffect(() => {
    if (!signedIn) return
    const couponsReq = dispatch(loadCoupons())
    const followedReq = dispatch(loadFollowedBrands())
    return () => {
      couponsReq.abort()
      followedReq.abort()
    }
  }, [dispatch, signedIn])

  const brand = useMemo(
    () => brandProfile ?? brands.find((item) => String(item.brand_id) === id),
    [brandProfile, brands, id],
  )

  // Prefer listings returned directly on the seller/brand endpoints, falling back
  // to any matching records already loaded in the general discovery feed.
  const sellerListings = useMemo(() => {
    const byId = new Map<number, VideoItem>()
    const sellerId = seller?.seller_id
    for (const item of seller?.videos ?? []) byId.set(item.id, item)
    for (const item of brandVideos) byId.set(item.id, item)
    for (const item of feed) {
      if (
        String(item.brand_id) === id ||
        String(item.seller_id) === id ||
        (sellerId !== undefined && item.seller_id === sellerId)
      ) {
        if (!byId.has(item.id)) byId.set(item.id, item)
      }
    }
    return Array.from(byId.values())
  }, [seller?.videos, seller?.seller_id, brandVideos, feed, id])

  // Header contact & category details come from the seller/brand endpoints first,
  // then fall back to the brand's own listings.
  const contact = useMemo(() => {
    const first = (pick: (item: VideoItem) => string | undefined) => {
      for (const item of sellerListings) {
        const value = pick(item)?.trim()
        if (value) return value
      }
      return undefined
    }
    const sellerCategories =
      seller?.categories && seller.categories.length > 0
        ? seller.categories.join(', ')
        : seller?.categories_raw?.trim() || undefined
    const brandCategories =
      brandProfile?.categories && brandProfile.categories.length > 0
        ? brandProfile.categories.join(', ')
        : brandProfile?.categories_raw?.trim() || undefined

    return {
      website:
        seller?.destination_link?.trim() ||
        seller?.website_url?.trim() ||
        seller?.website?.trim() ||
        brandProfile?.website?.trim() ||
        first((item) => item.destination_link || item.website_url),
      phone:
        seller?.phone?.trim() ||
        seller?.phone_number?.trim() ||
        seller?.telephone?.trim() ||
        first((item) => item.phone || item.phone_number || item.telephone),
      whatsapp:
        seller?.whatsapp_url?.trim() ||
        first((item) => (item.has_whatsapp ? item.whatsapp_url : undefined)),
      reviews: seller?.product_reviews_link?.trim() || first((item) => item.product_reviews_link),
      category: sellerCategories || brandCategories || first((item) => item.category_name),
      location: first((item) => item.location),
    }
  }, [sellerListings, seller, brandProfile])

  const shnouponEntries = useMemo(
    () => feedToShnouponEntries(sellerListings, coupons),
    [sellerListings, coupons],
  )

  const feedLoading = feedStatus === 'idle' || feedStatus === 'loading'
  const listingsLoading =
    sellerStatus === 'loading' || brandVideosStatus === 'loading' || feedLoading

  const [tab, setTab] = useState<Tab>('listings')
  const [listQuery, setListQuery] = useState('')
  const [listPriceRange, setListPriceRange] = useState<PriceRangeOption>('all')
  const [listShnouponOnly, setListShnouponOnly] = useState(false)
  const [listSort, setListSort] = useState<ListingSortOption>('relevance')
  const [gateOpen, setGateOpen] = useState(false)
  const [shared, setShared] = useState(false)

  // The seller route is the only one with a display name; the brand's own
  // store name stands in until it answers, and a brand we have not loaded yet
  // is not an error while the feed is still arriving.
  const name = sellerDisplayName(seller) ?? brand?.store_name ?? ''
  const isStandaloneGeneric = isGenericBrandName(name)
  const known = Boolean(!isStandaloneGeneric && (brand || seller || sellerListings.length > 0))
  const selectedLocation = useAppSelector(selectSelectedLocation)
  const businessesLabel = isBroadLocation(selectedLocation)
    ? 'Explore businesses'
    : 'Local businesses'

  if (!known && feedLoading) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-10" aria-busy="true">
        <div className="h-7 w-56 animate-pulse rounded bg-slate-200" />
        <p className="mt-6 text-[13px] text-slate-500">Loading business...</p>
      </div>
    )
  }

  if (!known) {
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

  const listings = sellerListings.map(videoToListing)
  const avatarUrl = seller?.avatar_url || brand?.avatar_url || ''
  const bio = (seller?.bio ?? brand?.bio ?? '').trim()

  // Counts: the seller's own figures where it gives them, the brand's where it
  // does not, and what is actually on the page as a last resort.
  const listingCount =
    seller?.listing_count ?? seller?.video_count ?? brand?.video_count ?? listings.length
  // The follow reducer writes the server's own count into the brand and
  // seller records, so these already account for this customer's own click.
  const followerCount = brand?.follower_count ?? seller?.follower_count
  const shnouponCount = seller?.shnoupon_count ?? shnouponEntries.length

  // The storefronts this seller publishes under (`approved_brands` and/or `brands`).
  const sellerBrands = [...(seller?.approved_brands ?? []), ...(seller?.brands ?? [])]
    .map((item) => ({
      id: item.brand_id ?? item.id,
      label: (item.store_name ?? item.name ?? '').trim(),
    }))
    .filter((item) => item.label && !isGenericBrandName(item.label))
    .filter(
      (item, index, list) =>
        list.findIndex((other) => other.label.toLowerCase() === item.label.toLowerCase()) === index,
    )

  const business: BusinessSummary = {
    id,
    name,
    categoryLabel: contact.category ?? '',
    location: contact.location ?? '',
    logoUrl: avatarUrl,
    listingCount,
  }
  const savedLocal = savedBusinesses.some((item) => item.id === id)
  const isFollowed = Boolean(
    brandProfile?.is_followed ??
    brand?.is_followed ??
    (followedBrands.some((b) => String(b.brand_id) === id) || savedLocal),
  )
  const mediaListings = listings.filter((listing) => listing.hasVideo)

  const onSave = async () => {
    if (!signedIn) {
      setGateOpen(true)
      return
    }
    if (followBusy) return
    const result = await dispatch(toggleFollowBrand({ brandId: id, currentlyFollowed: isFollowed }))
    if (toggleFollowBrand.fulfilled.match(result)) {
      if (result.payload.isFollowed !== savedLocal) {
        dispatch(toggleSavedBusiness(business))
      }
    }
  }

  const onShare = async () => {
    try {
      const url = window.location.href
      if (navigator.share) await navigator.share({ title: name, url })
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
      <SeoHead seo={brandProfile?.seo ?? seller?.seo} />
      <PageHeader
        title={brandProfile?.seo?.h1_title ?? seller?.seo?.h1_title ?? name}
        crumbs={[{ label: businessesLabel, to: '/businesses' }, { label: name }]}
      />

      {/* Profile card */}
      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="ring-tile bg-tile text-navy-800 grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full text-2xl font-extrabold ring-4">
            {avatarUrl ? (
              <img
                src={avatarUrl || PLACEHOLDER_IMAGE}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              (name[0] ?? '?').toUpperCase()
            )}
          </div>

          <div className="flex-1">
            {/* The publisher is labelled as the seller here, not the brand. */}
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Seller</p>
            <h2 className="text-navy-800 flex items-center gap-1.5 text-lg font-extrabold">
              {name}
              {(seller?.is_verified || brandProfile?.verified) && (
                <FaCircleCheck
                  className="text-accent-500 h-4 w-4"
                  aria-label="Verified seller"
                  role="img"
                />
              )}
            </h2>
            {contact.category && (
              <p className="mt-0.5 text-[13px] text-slate-500">{contact.category}</p>
            )}

            {bio && <p className="mt-2 max-w-xl text-[13px] text-slate-600">{bio}</p>}

            {/* Counts */}
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12px] text-slate-500">
              {followerCount !== undefined && (
                <span>
                  <strong className="text-navy-800 font-extrabold">{followerCount}</strong>{' '}
                  {followerCount === 1 ? 'Follower' : 'Followers'}
                </span>
              )}
              <span>
                <strong className="text-navy-800 font-extrabold">{listingCount}</strong>{' '}
                {listingCount === 1 ? 'Listing' : 'Listings'}
              </span>
              <span>
                <strong className="text-navy-800 font-extrabold">{shnouponCount}</strong>{' '}
                {shnouponCount === 1 ? 'Shnoupon' : 'Shnoupons'}
              </span>
              {contact.location && (
                <span className="flex items-center gap-1.5">
                  <FaLocationDot className="text-accent-500 h-3 w-3" aria-hidden="true" />
                  {contact.location}
                </span>
              )}
            </div>

            {/* The storefronts this seller publishes under. */}
            {sellerBrands.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-400">Brands</span>
                {sellerBrands.map((item) => (
                  <span
                    key={`${item.id}-${item.label}`}
                    className="bg-tile text-navy-800 rounded-full px-2.5 py-[3px] text-[11px] font-semibold"
                  >
                    {item.label}
                  </span>
                ))}
              </div>
            )}

            {/* Contact actions — only the ones this seller actually published. */}
            {(contact.website || contact.phone || contact.whatsapp || contact.reviews) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {contact.website && (
                  <ContactAction icon={FaGlobe} label="Website Link" href={contact.website} />
                )}
                {contact.phone && (
                  <ContactAction
                    icon={FaPhone}
                    label="Call Now"
                    href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
                  />
                )}
                {contact.whatsapp && (
                  <ContactAction icon={FaWhatsapp} label="WhatsApp" href={contact.whatsapp} />
                )}
                {contact.reviews && (
                  <ContactAction icon={FaStar} label="View Reviews" href={contact.reviews} />
                )}
              </div>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            {contact.website && (
              <a
                href={contact.website}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-accent-500 hover:bg-accent-600 flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-bold text-white transition"
              >
                <FaGlobe className="h-3.5 w-3.5" aria-hidden="true" />
                Visit Website
              </a>
            )}

            <button
              type="button"
              disabled={followBusy}
              aria-busy={followBusy}
              onClick={onSave}
              aria-pressed={isFollowed}
              aria-label={isFollowed ? 'Unfollow this business' : 'Follow this business'}
              className={cn(
                'hover:border-accent-400 flex h-10 items-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold transition disabled:opacity-60',
                isFollowed
                  ? 'border-badge text-badge bg-pink-50/60'
                  : 'border-slate-300 text-slate-700',
              )}
            >
              {followBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Heart className={cn('h-4 w-4', isFollowed && 'fill-badge')} />
              )}
              {isFollowed ? 'Following' : 'Follow'}
            </button>

            <button
              type="button"
              onClick={onShare}
              aria-label="Share this business"
              className="hover:border-accent-400 grid h-10 w-10 place-items-center rounded-full border border-slate-300 text-slate-500 transition"
            >
              <FaShareNodes className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {/* Reporting a seller is its own page, pre-selected from here. */}
            <Link
              to={`/report-seller?seller=${encodeURIComponent(id)}&name=${encodeURIComponent(name)}`}
              aria-label="Report this seller"
              className="grid h-10 w-10 place-items-center rounded-full border border-slate-300 text-slate-500 transition hover:border-red-300 hover:text-red-600"
            >
              <FaFlag className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {followError && (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
          >
            {followError}
          </p>
        )}

        {shared && (
          <p className="mt-3 text-[12px] font-semibold text-[#2fa84f]">Link copied to clipboard.</p>
        )}
      </section>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Business sections"
        className="mb-4 flex gap-1 border-b border-slate-200"
      >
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
              Published listings ({listingCount})
            </h3>
            {listings.length === 0 && listingsLoading ? (
              <p
                aria-busy="true"
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-10 text-center text-[13px] text-slate-500"
              >
                Loading listings...
              </p>
            ) : (
              <>
                {listings.length > 0 && (
                  <CollectionToolbar
                    query={listQuery}
                    onQueryChange={setListQuery}
                    placeholder={`Search ${name}'s listings...`}
                    priceRange={listPriceRange}
                    onPriceRangeChange={setListPriceRange}
                    shnouponOnly={listShnouponOnly}
                    onShnouponOnlyChange={setListShnouponOnly}
                    sort={listSort}
                    onSortChange={setListSort}
                  />
                )}
                <ListingGrid
                  listings={filterAndSortListings(listings, {
                    query: listQuery,
                    priceRange: listPriceRange,
                    shnouponOnly: listShnouponOnly,
                    sort: listSort,
                  })}
                  showShnouponBadge
                />
              </>
            )}
          </>
        )}

        {tab === 'media' &&
          (mediaListings.length > 0 ? (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {mediaListings.map((listing) => (
                <li key={listing.id}>
                  <Link
                    to={listingHref(listing)}
                    className="relative block aspect-square overflow-hidden rounded-xl bg-slate-100"
                  >
                    {listing.posterVideoUrl ? (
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
                          className="relative h-full w-full object-cover"
                        />
                      </>
                    ) : (
                      <img
                        src={listing.imageUrl}
                        alt={listing.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    )}
                    <span className="absolute inset-0 grid place-items-center bg-black/25">
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-black/65 text-white">
                        <Play className="h-4 w-4 translate-x-px fill-current" aria-hidden="true" />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyTab message={`${name} has not published any video yet.`} />
          ))}

        {tab === 'shnoupons' &&
          (shnouponEntries.length > 0 ? (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {shnouponEntries.map((entry) => (
                <li key={entry.listing.id}>
                  <ShnouponCard listing={entry.listing} discount={entry.discount} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyTab message={`${name} has no Shnoupons running right now.`} />
          ))}
      </div>

      <GuestLoginPrompt
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        reason="save a business"
      />
    </div>
  )
}

function EmptyTab({ message }: { message: string }) {
  return (
    <p className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-[13px] text-slate-500">
      {message}
    </p>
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
