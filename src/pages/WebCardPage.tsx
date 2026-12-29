import { destinationUrl, fetchVideoByBragTag, type VideoItem } from '@/api/catalogue'
import { DetailedDescription } from '@/components/catalogue/DetailedDescription'
import { ListingComments } from '@/components/catalogue/ListingComments'
import { SeoHead } from '@/components/common/SeoHead'
import { BackButton } from '@/components/layout/BackButton'
import { GuestLoginPrompt } from '@/components/modals/GuestLoginPrompt'
import { ReportContentSheet } from '@/components/modals/ReportContentSheet'
import { ShnouponAlertDialog } from '@/components/modals/ShnouponAlertDialog'
import { listingSlug, parseListingParam } from '@/lib/bragTag'
import { cn } from '@/lib/cn'
import { formatListingPrice } from '@/lib/videoListing'
import { useToggleWishlist } from '@/hooks/useToggleWishlist'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  fetchVideoDetail,
  selectVideoDetail,
  selectVideoDetailError,
  selectVideoDetailStatus,
} from '@/store/catalogueSlice'
import { selectSiteConfig } from '@/store/cmsSlice'
import { videoToListing } from '@/lib/videoListing'
import { Check, Copy, ExternalLink, Globe, Heart } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

const DEFAULT_DISCLAIMER =
  'Brags lists products and services published by independent businesses. Purchases are made on the business’s own website, and Brags is not a party to the transaction.'

/**
 * The dedicated detail screen for a web card (`media_type === "web"`).
 *
 * Deliberately not the product detail page. A web card is a link to somewhere
 * else: there is no video to play, no gallery of the item, and nothing that
 * could go in a Basket, because Brags never holds it. Showing those controls
 * greyed out would imply the data was missing rather than inapplicable, so the
 * page carries only what a link actually has — where it goes, who published it,
 * and any code that applies at the other end.
 */
export function WebCardPage() {
  const { id } = useParams()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const detail = useAppSelector(selectVideoDetail)
  const status = useAppSelector(selectVideoDetailStatus)
  const error = useAppSelector(selectVideoDetailError)
  const siteConfig = useAppSelector(selectSiteConfig)

  /*
   * Business-published web cards carry a BragTag like any other listing, so
   * this route takes the same two forms as `/listing/:id`: the public slug
   * (`official-website-BR000231`) and the older bare id.
   */
  const route = useMemo(() => parseListingParam(id ?? ''), [id])
  const [resolvedId, setResolvedId] = useState<number | null>(null)
  const [tagMissing, setTagMissing] = useState(false)

  const numericId = route.id ?? resolvedId

  useEffect(() => {
    if (!route.bragTag) {
      setResolvedId(null)
      setTagMissing(false)
      return
    }

    const controller = new AbortController()
    setTagMissing(false)
    fetchVideoByBragTag(route.bragTag, controller.signal)
      .then((found) => {
        if (controller.signal.aborted) return
        if (found) setResolvedId(found.id)
        else setTagMissing(true)
      })
      .catch(() => {
        if (!controller.signal.aborted) setTagMissing(true)
      })

    return () => controller.abort()
  }, [route.bragTag])

  useEffect(() => {
    if (numericId !== null) void dispatch(fetchVideoDetail(numericId))
  }, [dispatch, numericId])

  // While moving between cards the store still holds the previous one.
  const item: VideoItem | null =
    detail !== null && numericId !== null && detail.id === numericId ? detail : null
  const listing = useMemo(() => (item ? videoToListing(item) : null), [item])

  /* Canonicalise `/web-card/231` to its BragTag URL once the record lands. */
  useEffect(() => {
    if (!item || id === undefined) return
    const tag = item.brags_tag?.trim()
    if (!tag) return

    const canonical = listingSlug(String(item.id), item.title || item.caption, tag)
    if (canonical !== id) navigate(`/web-card/${canonical}`, { replace: true })
  }, [item, id, navigate])

  const isResolvingTag = route.bragTag !== undefined && resolvedId === null && !tagMissing
  const isLoading =
    item === null && (isResolvingTag || (numericId !== null && status === 'loading'))
  const failed = item === null && (tagMissing || (numericId !== null && status === 'failed'))

  if (isLoading || (!item && !failed && !error)) {
    return (
      <div
        className="mx-auto w-full max-w-[900px] px-4 pt-4 pb-10 lg:max-w-[1280px]"
        aria-busy="true"
      >
        <div className="h-9 w-24 animate-pulse rounded-full bg-slate-100" />
        <div className="mt-4 grid gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="aspect-[16/10] animate-pulse rounded-2xl bg-slate-100" />
          <div>
            <div className="h-6 w-2/3 animate-pulse rounded bg-slate-100" />
            <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-slate-100" />
            <div className="mt-4 h-11 w-full animate-pulse rounded-full bg-slate-100" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[900px] px-4 pt-4 pb-10 lg:max-w-[1280px]">
      <SeoHead seo={item?.seo} />
      <div className="mb-4 flex items-center gap-3">
        <BackButton fallback="/search" />
        <span className="text-[13px] font-semibold text-slate-500">Back</span>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {error}
          {numericId !== null && (
            <>
              {' '}
              <button
                type="button"
                onClick={() => void dispatch(fetchVideoDetail(numericId))}
                className="font-semibold underline underline-offset-2"
              >
                Try again
              </button>
            </>
          )}
        </p>
      )}

      {item && listing && (
        <WebCardDetail
          item={item}
          disclaimer={siteConfig?.listing_disclaimer?.trim() || DEFAULT_DISCLAIMER}
          priceLabel={formatListingPrice(listing, { compactDecimals: true }).label}
          listing={listing}
        />
      )}
    </div>
  )
}

interface WebCardDetailProps {
  item: VideoItem
  disclaimer: string
  priceLabel: string
  listing: ReturnType<typeof videoToListing>
}

function WebCardDetail({ item, disclaimer, priceLabel, listing }: WebCardDetailProps) {
  const { toggle, savingId } = useToggleWishlist()
  const saved = useAppSelector((state) => state.wishlist.items.some((i) => i.id === listing.id))
  const saving = savingId === listing.id

  const [shnouponOpen, setShnouponOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [gateOpen, setGateOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)

  const websiteUrl = destinationUrl(item)
  const code = item.shnoupon_code?.trim() || ''
  const discount = item.shnoupon_badge?.trim() || 'Shnoupon available'
  const publisher = item.brand_name || item.brand || item.website_name || ''
  const crumbs = [item.category_name, item.child_category_name].filter(Boolean)
  // Both bodies show: the short description first, then the seller's optional
  // long-form copy, unless that only repeats the short one.
  const shortBody = (item.description || item.caption || '').trim()
  const longBody = item.detailed_description?.trim() ?? ''
  const detailedBody = longBody && longBody !== shortBody ? longBody : ''

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
      <article>
        {/*
         * One column in the app, two on the website: the hero and the
         * disclaimer on the left, everything that describes the link on the
         * right — the same split the product page uses, so the two detail
         * screens feel like the same site. Every field is present at both
         * widths; only the arrangement differs.
         */}
        <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="flex flex-col gap-4">
            {/* Hero: 16:10, labelled as a web card on one corner and marked as
                a link out on the other. No play button — there is no video. */}
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100">
              {listing.imageIsPlaceholder ? (
                <div className="bg-website-bg flex h-full w-full flex-col items-center justify-center gap-3">
                  <span className="text-navy-800 grid h-16 w-16 place-items-center rounded-full bg-white shadow-sm">
                    <Globe className="h-7 w-7" aria-hidden="true" />
                  </span>
                  {listing.sourceDomain && (
                    <span className="text-navy-800 text-[15px] font-bold">
                      {listing.sourceDomain}
                    </span>
                  )}
                </div>
              ) : (
                <img
                  src={listing.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              )}

              <span className="text-navy-800 absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold shadow-sm backdrop-blur-sm">
                Web Card
              </span>
              <span className="text-navy-800 absolute right-3 bottom-3 grid h-8 w-8 place-items-center rounded-lg bg-white shadow-sm">
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>

            {/* On the website the disclaimer sits under the hero, where the
              product page puts it; in the app it closes the page. */}
            <p className="hidden rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-[11px] leading-relaxed text-slate-500 lg:block">
              {disclaimer}
            </p>
          </div>

          <div className="flex flex-col">
            {/* Breadcrumb + BragTag */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-slate-500 max-lg:mt-4">
              {crumbs.length > 0 && <span>{crumbs.join(' \u203a ')}</span>}
              {item.brags_tag?.trim() && (
                <span className="bg-tile text-navy-800 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide">
                  {item.brags_tag}
                </span>
              )}
            </div>

            <div className="mt-2 flex items-start justify-between gap-4">
              <h1 className="text-navy-800 text-[22px] leading-snug font-extrabold sm:text-[26px]">
                {item.title || item.caption || 'Untitled'}
              </h1>

              <button
                type="button"
                onClick={() => {
                  if (!toggle(listing)) setGateOpen(true)
                }}
                aria-pressed={saved}
                aria-busy={saving}
                disabled={saving}
                aria-label={saved ? 'Remove from Wishlist' : 'Save to Wishlist'}
                className="hover:text-navy-800 mt-1 shrink-0 rounded-full p-1 text-slate-400 transition disabled:opacity-50"
              >
                <Heart
                  className={cn(
                    'h-5 w-5',
                    saved && 'fill-navy-800 text-navy-800',
                    saving && 'animate-pulse',
                  )}
                />
              </button>
            </div>

            {listing.sourceDomain && (
              <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-slate-500">
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {listing.sourceDomain}
              </p>
            )}

            {/* The publisher, linked by seller id — a web card's `brand_name` is
            often just the product title repeated. */}
            {publisher && (
              <p className="mt-1.5 text-[13px] text-slate-600">
                By{' '}
                {listing.businessId ? (
                  <Link
                    to={`/business/${listing.businessId}`}
                    className="text-navy-800 font-bold hover:underline"
                  >
                    {publisher}
                  </Link>
                ) : (
                  <span className="text-navy-800 font-bold">{publisher}</span>
                )}
              </p>
            )}

            {priceLabel && (
              <p className="text-navy-800 mt-3 text-[20px] font-extrabold">{priceLabel}</p>
            )}

            {websiteUrl ? (
              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (!code) return
                  e.preventDefault()
                  setShnouponOpen(true)
                }}
                className="bg-website hover:bg-website-hover text-navy-800 mt-5 flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-[14px] font-bold transition"
              >
                View Website
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <span className="mt-5 flex w-full cursor-not-allowed items-center justify-center rounded-full bg-slate-100 px-4 py-3 text-[14px] font-semibold text-slate-400">
                Link unavailable
              </span>
            )}

            {/* Shnoupon offer card. The code is printed here as well as in the
            dialog: someone who reached this page already chose to look. */}
            {code && (
              <div className="bg-shnoupon-soft mt-4 rounded-2xl p-4">
                <span className="bg-shnoupon inline-block rounded-full px-3 py-1 text-[10px] font-extrabold tracking-[0.08em] text-white uppercase">
                  Shnoupon
                </span>
                <p className="text-shnoupon-ink mt-2 text-[22px] leading-none font-extrabold">
                  {discount}
                </p>
                <p className="mt-2 text-[12px] text-slate-600">
                  Apply this code at checkout on the business&rsquo;s own website.
                </p>

                <div className="mt-3 flex items-center gap-2 rounded-full bg-white p-1 pl-4">
                  <span className="text-navy-800 min-w-0 flex-1 truncate text-[15px] font-extrabold tracking-[0.08em]">
                    {code}
                  </span>
                  <button
                    type="button"
                    onClick={copyCode}
                    aria-live="polite"
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-bold text-white transition',
                      copied ? 'bg-success' : 'bg-shnoupon hover:bg-shnoupon-ink',
                    )}
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy Code
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {(shortBody || detailedBody) && (
              <section className="mt-6">
                <h2 className="text-navy-800 text-[15px] font-extrabold">About this link</h2>
                {shortBody && (
                  <p className="mt-2.5 text-[13px] leading-relaxed text-slate-600">{shortBody}</p>
                )}
                {/* Same block rendering as the listing page, so a business's
                    bullets and headings read alike on both detail pages. */}
                {detailedBody && <DetailedDescription text={detailedBody} />}
              </section>
            )}

            <WebCardContact item={item} />
          </div>
        </div>

        {/* Full width under both columns: a thread reads badly in half a page. */}
        <ListingComments
          listingId={String(item.id)}
          onRequireAuth={() => setGateOpen(true)}
          onReport={() => setReportOpen(true)}
        />

        {/* In the app the disclaimer closes the page; on the website it has
          already been shown under the hero. */}
        <p className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-[11px] leading-relaxed text-slate-500 lg:hidden">
          {disclaimer}
        </p>
      </article>

      {code && websiteUrl && (
        <ShnouponAlertDialog
          open={shnouponOpen}
          onClose={() => setShnouponOpen(false)}
          code={code}
          discount={discount}
          summary={publisher ? `An exclusive Shnoupon from ${publisher}.` : undefined}
          websiteUrl={websiteUrl}
        />
      )}

      <GuestLoginPrompt
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        reason="save items to your Wishlist"
      />

      <ReportContentSheet
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        subject={item.title || 'this web card'}
        target={{ kind: 'listing', id: String(item.id) }}
      />
    </>
  )
}

/** Shared with the product page: WhatsApp and Call as equal halves, Reviews under. */
function WebCardContact({ item }: { item: VideoItem }) {
  const phone = (item.phone || item.phone_number || item.telephone)?.trim()
  const whatsappUrl = item.has_whatsapp ? item.whatsapp_url?.trim() : undefined
  const reviewsUrl = item.product_reviews_link?.trim()

  if (!phone && !whatsappUrl && !reviewsUrl) return null

  return (
    <section className="mt-6">
      <h2 className="text-navy-800 text-[15px] font-extrabold">Contact</h2>
      <div className="mt-2 flex flex-col gap-2">
        {(whatsappUrl || phone) && (
          <div className="grid auto-cols-fr grid-flow-col items-stretch gap-2">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-whatsapp hover:bg-whatsapp-hover flex items-center justify-center rounded-full px-4 py-2.5 text-[13px] font-bold text-white transition"
              >
                WhatsApp
              </a>
            )}
            {phone && (
              <a
                href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                className="bg-accent-soft text-accent-600 flex items-center justify-center rounded-full px-4 py-2.5 text-[13px] font-bold transition hover:brightness-95"
              >
                Call Now
              </a>
            )}
          </div>
        )}
        {reviewsUrl && (
          <a
            href={reviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center rounded-full bg-amber-50 px-4 py-2.5 text-[13px] font-bold text-amber-700 transition hover:bg-amber-100"
          >
            View Reviews
          </a>
        )}
      </div>
    </section>
  )
}
