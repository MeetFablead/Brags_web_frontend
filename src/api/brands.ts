import type { VideoItem } from '@/api/catalogue'
import { apiClient } from '@/api/client'
import type { SeoData } from '@/api/seo'

/**
 * Brands (a.k.a. Local Businesses).
 *
 * ⚠ A brand is not a seller. One seller can publish under several brands, so
 * `brand_id` addresses the storefront and the seller behind it is fetched
 * separately with {@link fetchBrandSeller}. The home row shows brands; the
 * listing-detail and profile pages label the publisher as the seller.
 */
export interface Brand {
  brand_id: number
  store_name: string
  avatar_url: string
  follower_count: number
  /** How many listings the brand has published — the count shown on the card. */
  video_count: number
  bio: string
  is_followed: boolean
  /** True on the system catch-all brand, which is normally filtered out. */
  is_system_generic?: boolean
  /** "2026-12-25 10:54:23" — a space, not an ISO "T". */
  date_created: string
  brand_post_id: number
  website?: string
  verified?: boolean
  seller_id?: number
  categories?: string[]
  categories_raw?: string
  shnoupon_offers?: string[]
  seo?: SeoData
}

export interface BrandsPage {
  items: Brand[]
  total: number
  pages: number
  current_page: number
}

export interface BrandsResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  /** Tolerated shapes: `{ items }`, `{ brands }`, or a bare array. */
  data?: Partial<BrandsPage> & { brands?: unknown[] }
}

export interface BrandsParams {
  page?: number
  per_page?: number
  /**
   * Include the system `Generic` brand, which the server now hides by default.
   * It is a catch-all bucket, not a storefront, so the UI never asks for it.
   */
  include_generic?: 1
}

/**
 * Which brand list to read.
 *
 * `customer` (`customer/brands`) personalises `is_followed` for the signed-in
 * customer. `public` (`brands`) is the whole catalogue and needs no token.
 * Both return the identical envelope and the identical five rows when called
 * unauthenticated (verified), so they are interchangeable for a guest.
 */
export type BrandsScope = 'public' | 'customer'

/**
 * Lists the platform's brands.
 *
 * Supported methods on both routes: `GET, HEAD` (verified; despite being
 * requested as PUT, every other verb returns 405).
 *
 * ⚠ `customer/brands` reportedly returns only one brand when a customer token
 * is sent, while the public `brands` route always returns the full catalogue.
 * That is why the scope is selectable and why the thunk falls back to `public`
 * when the customer route returns fewer rows than its own `total` claims.
 */
export async function fetchBrands(
  params: BrandsParams = {},
  signal?: AbortSignal,
  scope: BrandsScope = 'customer',
) {
  const path = scope === 'public' ? 'brands' : 'customer/brands'
  const { data } = await apiClient.get<BrandsResponse>(path, { params, signal })
  return data
}

/** The public catalogue, for guests and as the fallback described above. */
export async function fetchPublicBrands(params: BrandsParams = {}, signal?: AbortSignal) {
  return fetchBrands(params, signal, 'public')
}

/**
 * Whether a response is missing rows its own `total` says exist.
 *
 * Used to detect the truncation described on {@link fetchBrands}: a first page
 * holding fewer brands than `total`, with no further pages to fetch them from.
 */
export function isTruncatedBrandsPage(res: BrandsResponse | undefined): boolean {
  const data = res?.data
  if (!data || Array.isArray(data)) return false
  const { total, pages } = data
  if (typeof total !== 'number' || total <= 0) return false
  // More pages available is ordinary pagination, not truncation.
  if (typeof pages === 'number' && pages > 1) return false
  return brandsFrom(res).length < total
}

/**
 * "Generic" is the default classification for businesses without an approved
 * brand. Listings may still publish under it, but it must never appear as a
 * standalone business or brand profile.
 */
export function isGenericBrandName(name?: string | null): boolean {
  return (name ?? '').trim().toLowerCase() === 'generic'
}

/**
 * Reads the brand list out of whichever key the API used.
 *
 * The shape is not settled — `data.items` is what staging returns, but
 * `data.brands` and a bare `data` array are both tolerated rather than
 * rendering an empty row if the backend changes its mind.
 */
export function brandsFrom(res: BrandsResponse | undefined): Brand[] {
  const data = res?.data
  const rows = Array.isArray(data)
    ? (data as Brand[])
    : Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.brands)
        ? (data.brands as Brand[])
        : []
  return rows.filter((brand) => !isGenericBrandName(brand.store_name))
}

/** `current_page < pages`, defaulting to "no more" when either is missing. */
export function hasMoreBrands(res: BrandsResponse | undefined): boolean {
  const data = res?.data
  if (!data || Array.isArray(data)) return false
  const page = data.current_page
  const pages = data.pages
  return typeof page === 'number' && typeof pages === 'number' && page < pages
}

/**
 * The seller behind a brand.
 *
 * ⚠ Shape not yet verified against staging, so every field is optional and the
 * caller falls back to the brand's own name. This is the only route that can
 * give a seller a display name — the listings feed carries `seller_id` and an
 * avatar but no name.
 */
export interface BrandSeller {
  brand_id?: number
  brand_name?: string
  seller_id?: number
  name?: string
  seller_name?: string
  display_name?: string
  store_name?: string
  avatar_url?: string
  bio?: string
  phone?: string
  phone_number?: string
  telephone?: string
  whatsapp_number?: string
  whatsapp_url?: string
  product_reviews_link?: string
  /** Public contact address; the profile's Email action is hidden without it. */
  email?: string
  website?: string
  website_url?: string
  destination_link?: string
  categories?: string[]
  categories_raw?: string
  is_verified?: boolean
  follower_count?: number
  listing_count?: number
  video_count?: number
  shnoupon_count?: number
  location?: string
  /** The other storefronts this seller publishes under. */
  brands?: { id?: number; brand_id?: number; store_name?: string; name?: string }[]
  approved_brands?: { id?: number; brand_id?: number; store_name?: string; name?: string }[]
  /** Full published listings returned by `customer/brands/{id}/seller`. */
  videos?: VideoItem[]
  seo?: SeoData
}

export interface BrandDetailResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: Brand
}

export async function fetchBrandById(brandId: string | number, signal?: AbortSignal) {
  const { data } = await apiClient.get<BrandDetailResponse>(
    `customer/brands/${encodeURIComponent(String(brandId))}`,
    { signal },
  )
  return data
}

export async function fetchFollowedBrands(signal?: AbortSignal) {
  const { data } = await apiClient.get<BrandsResponse>('customer/brands/followed', { signal })
  return data
}

export interface BrandSellerResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: BrandSeller
}

/** The seller publishing a brand, for the profile header. */
export async function fetchBrandSeller(brandId: string | number, signal?: AbortSignal) {
  const { data } = await apiClient.get<BrandSellerResponse>(
    `customer/brands/${encodeURIComponent(String(brandId))}/seller`,
    { signal },
  )
  return data
}

/** The seller's display name, whichever key carries it. */
export function sellerDisplayName(seller: BrandSeller | undefined): string | undefined {
  const name =
    seller?.name ?? seller?.seller_name ?? seller?.display_name ?? seller?.store_name ?? undefined
  const trimmed = name?.trim()
  return trimmed ? trimmed : undefined
}

/** What a follow or unfollow reports back. */
export interface FollowState {
  id?: number
  brand_id?: number
  seller_id?: number
  is_followed?: boolean
  is_saved?: boolean
  follower_count?: number
}

export interface FollowResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: FollowState
}

/**
 * Which id the follow is addressed by.
 *
 * The server keeps `followed_brands` and `saved_sellers` in step, so either
 * route produces the same state; the caller simply uses whichever id it holds.
 */
export type FollowTarget = 'brands' | 'sellers'

/**
 * Follows a business.
 *
 * Requires a bearer token. The response carries the authoritative
 * `follower_count`, so the caller should adopt it rather than keep counting
 * locally — two tabs, or a follow from the app, would otherwise drift.
 */
export async function followBusiness(
  id: string | number,
  target: FollowTarget = 'brands',
  signal?: AbortSignal,
) {
  const { data } = await apiClient.post<FollowResponse>(
    `customer/${target}/${encodeURIComponent(String(id))}/follow`,
    {},
    { signal },
  )
  return data
}

/** Unfollows a business. Same routes as {@link followBusiness}, with DELETE. */
export async function unfollowBusiness(
  id: string | number,
  target: FollowTarget = 'brands',
  signal?: AbortSignal,
) {
  const { data } = await apiClient.delete<FollowResponse>(
    `customer/${target}/${encodeURIComponent(String(id))}/follow`,
    { signal },
  )
  return data
}

/**
 * An approved, registered business.
 *
 * ⚠ Distinct from {@link Brand}: a brand is a storefront label, a business is
 * the registered trader behind it. Contact details live here, and several are
 * duplicated under more than one key (`phone`/`phone_number`/`telephone`).
 */
export interface Business {
  id: number
  seller_id: number
  brand_id: number
  store_name: string
  location: string
  avatar: string
  logo_url: string
  listing_count: number
  /** Older name for `listing_count`; some records still carry only this. */
  video_count?: number
  phone?: string
  phone_number?: string
  telephone?: string
  whatsapp_number?: string
  whatsapp_url?: string
  website?: string
  website_url?: string
  product_reviews_link?: string
  is_followed: boolean
  followers?: number
  follower_count?: number
  saved_count?: number
  bio?: string
  /** Set on the system `Generic` bucket, which is not a real storefront. */
  is_system_generic?: boolean
}

export interface BusinessesResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  /** Tolerated shapes: `{ items }`, `{ businesses }`, or a bare array. */
  data?: unknown
}

/**
 * Registered businesses, with contact details.
 *
 * Unlike `customer/brands` this never includes the system `Generic` brand, and
 * it carries the phone, WhatsApp and website fields the brand list omits.
 */
export async function fetchBusinesses(params: BrandsParams = {}, signal?: AbortSignal) {
  const { data } = await apiClient.get<BusinessesResponse>('customer/businesses', {
    params,
    signal,
  })
  return data
}

/** Reads the business list out of whichever key the API used. */
export function businessesFrom(res: BusinessesResponse | undefined): Business[] {
  const data = res?.data
  if (Array.isArray(data)) return data as Business[]
  const page = data as { items?: unknown[]; businesses?: unknown[] } | undefined
  if (Array.isArray(page?.items)) return page.items as Business[]
  if (Array.isArray(page?.businesses)) return page.businesses as Business[]
  return []
}

/** The first non-empty phone number, whichever key carries it. */
export function businessPhone(business: Pick<Business, 'phone' | 'phone_number' | 'telephone'>) {
  const value =
    business.phone?.trim() || business.phone_number?.trim() || business.telephone?.trim()
  return value || undefined
}

/** The first non-empty website URL, whichever key carries it. */
export function businessWebsite(business: Pick<Business, 'website' | 'website_url'>) {
  const value = business.website?.trim() || business.website_url?.trim()
  return value || undefined
}

/** One option in the "Report a Seller" dropdown. */
export interface SellerOption {
  id: string
  name: string
}

export interface SellersListResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  /** Tolerated shapes: `{ sellers }`, `{ items }`, or a bare array. */
  data?: unknown
}

/** Lists sellers for the report dropdown. Requires a bearer token. */
export async function fetchSellersList(signal?: AbortSignal) {
  const { data } = await apiClient.get<SellersListResponse>('customer/sellers/list', { signal })
  return data
}

function readString(raw: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = raw[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
    if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  }
  return ''
}

/**
 * Normalises the sellers list into dropdown options.
 *
 * The API returns duplicate display names (several "Seller User" rows), so
 * options are deduplicated by id *and* by lower-cased name — otherwise the
 * dropdown shows the same name repeatedly with no way to tell them apart.
 * Entries missing either an id or a name are dropped: neither can be reported.
 */
export function sellerOptionsFrom(res: SellersListResponse | undefined): SellerOption[] {
  const data = res?.data
  const rows = Array.isArray(data)
    ? data
    : Array.isArray((data as { sellers?: unknown[] })?.sellers)
      ? (data as { sellers: unknown[] }).sellers
      : Array.isArray((data as { items?: unknown[] })?.items)
        ? (data as { items: unknown[] }).items
        : []

  const options: SellerOption[] = []
  const seenIds = new Set<string>()
  const seenNames = new Set<string>()

  for (const row of rows) {
    if (typeof row !== 'object' || row === null) continue
    const raw = row as Record<string, unknown>
    const id = readString(raw, ['brand_id', 'seller_id', 'id'])
    const name = readString(raw, ['store_name', 'brand_name', 'seller_name', 'name'])
    if (!id || !name || isGenericBrandName(name)) continue

    const nameKey = name.toLowerCase()
    if (seenIds.has(id) || seenNames.has(nameKey)) continue
    seenIds.add(id)
    seenNames.add(nameKey)
    options.push({ id, name })
  }

  return options
}

export interface ReportPayload {
  reason: string
  /** Sent as "" when the customer left the comments box blank. */
  details: string
}

export interface ReportResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
}

/** Reports a seller, addressed by brand id. Requires a bearer token. */
export async function reportBrand(
  brandId: string | number,
  payload: ReportPayload,
  signal?: AbortSignal,
) {
  const { data } = await apiClient.post<ReportResponse>(
    `customer/brands/${encodeURIComponent(String(brandId))}/report`,
    payload,
    { signal },
  )
  return data
}

/** Reports a single listing. Same body as {@link reportBrand}. */
export async function reportVideo(
  videoId: string | number,
  payload: ReportPayload,
  signal?: AbortSignal,
) {
  const { data } = await apiClient.post<ReportResponse>(
    `customer/videos/${encodeURIComponent(String(videoId))}/report`,
    payload,
    { signal },
  )
  return data
}
