import { apiClient } from '@/api/client'

export interface ApiCategory {
  id: number
  name: string
  slug: string
  parent: number
  description: string | null
  count: number
  image: string | null
  icon: string | null
  interested: boolean
  children: ApiCategory[]
}

export interface CategoriesResponse {
  status?: 'success' | 'error'
  message?: string
  data?: ApiCategory[]
}

/** The customer-facing category tree: top-level categories with nested children. */
export async function fetchCategoryTree() {
  const { data } = await apiClient.get<CategoriesResponse>('customer/categories')
  return data
}

export interface CategoryChild {
  id: number
  name: string
  slug: string
  image: string | null
  icon: string | null
}

/** A brand promoted on a category page. The field set is not yet settled. */
export interface CategoryBrand {
  id: number
  name?: string
  slug?: string
  logo?: string | null
}

export interface CategoryDetail {
  id: number
  name: string
  slug: string
  description: string | null
  image: string | null
  icon: string | null
  video_count: number
  brand_count: number
  children: CategoryChild[]
  brands: CategoryBrand[]
}

export interface CategoryDetailResponse {
  status?: 'success' | 'error'
  message?: string
  data?: CategoryDetail
}

/** One category by numeric id; the endpoint does not accept a slug. */
export async function fetchCategoryById(id: number) {
  const { data } = await apiClient.get<CategoryDetailResponse>(`customer/categories/${id}`)
  return data
}

/** A flat category match, carrying the path to its parent for display. */
export interface CategorySearchResult {
  id: number
  name: string
  parent_id: number
  parent_name: string | null
  /** e.g. "Physical Products > Fashion & Style+" */
  display_name: string
}

export interface CategorySearchResponse {
  status?: 'success' | 'error'
  message?: string
  data?: CategorySearchResult[]
}

export async function searchCategories(query: string, signal?: AbortSignal) {
  const { data } = await apiClient.get<CategorySearchResponse>('customer/categories/search', {
    params: { q: query },
    signal,
  })
  return data
}

/**
 * One item in the shared discovery feed. The same record powers Shnoup's swipe
 * cards and Brags' listing grids, so most fields are optional in practice and
 * several are duplicated under both a Shnoup-era and a Brags-era name
 * (`brand`/`brand_name`, `avatar_url`/`seller_avatar`, `media_type`/`type`).
 */
export interface VideoItem {
  id: number
  media_type: string
  type: string
  images: string[]
  image_attachment_ids: number[]
  title: string
  status: string
  brand: string
  brand_id: number | null
  brand_slug?: string | null
  business_id?: number | null
  brand_term_id: number | null
  seller_id: number | null
  brand_name: string
  avatar_url: string
  seller_avatar: string
  is_followed: boolean
  category_id: number | null
  category_name: string
  child_category_id: number | null
  child_category_name: string
  age_restriction: string
  destination_link: string
  website_url?: string
  whatsapp_number: string
  whatsapp_url: string
  has_whatsapp: boolean
  phone?: string
  phone_number?: string
  telephone?: string
  video_attachment_id: number | null
  video_url: string
  thumbnail_attachment_id: number | null
  thumbnail_url: string
  overlays: unknown[]
  caption: string
  description: string
  /** Pre-formatted by the API, e.g. "£0.00" — not a number. */
  price: string
  keywords: string
  location: string
  location_type: string | null
  location_lat: number | null
  location_lng: number | null
  location_radius: number | null
  brags_tag: string
  shnoupon_code: string
  /**
   * Public discount metadata, added alongside `search/ai`. `shnoupon_badge` is
   * a ready-made label such as "20% OFF" that can be shown to a guest without
   * revealing the code itself. `null` on every staging record so far.
   */
  shnoupon_discount_type?: string | null
  shnoupon_discount_value?: string | number | null
  shnoupon_badge?: string | null
  amazon_asin: string
  amazon_uk_url: string
  buy_on_amazon_url: string
  product_ids: number[]
  date: string
  item_reference: string
  product_reviews_link: string
  audio_type: string
  audio_title: string
  audio_url: string
  audio_track_id: number | null
  audio_rights_confirmed: boolean
  is_boosted: string
  boost_plan: string
  boost_start_date: string
  boost_end_date: string
  boost_active: boolean
  is_liked: boolean
  likes_count: number
  is_saved: boolean
  saves_count: number
  comments_count: number
  comments_enabled: boolean
  is_onboarding_demo: boolean
  is_web_card: boolean
  website_name: string
  website_domain: string
  search_query: string
  source_attribution: string
  onboarding_step: number | null
  onboarding_action: string | null
  share_url: string
  /** Only returned by the search endpoint. */
  already_added_in_wishlist?: boolean
  /** Only returned by the search endpoint. */
  already_added_in_basket?: boolean
}

export interface VideoFeedPage {
  items: VideoItem[]
  total: number
  pages: number
  current_page: number
}

export interface VideosResponse {
  status?: 'success' | 'error'
  message?: string
  data?: VideoFeedPage
}

/** Paging and filter controls; the endpoint takes no body, all are optional. */
export interface VideoFeedParams {
  page?: number
  per_page?: number
  /** Top-level category id. Ignored by the API if unsupported. */
  category_id?: number
  /** Subcategory id. Ignored by the API if unsupported. */
  child_category_id?: number
  /** Brand id filter supported by `customer/videos`. */
  brand_id?: number
  /** Seller id filter. */
  seller_id?: number
}

/** The shared discovery feed: published listings, videos and web cards. */
export async function fetchVideoFeed(params: VideoFeedParams = {}, signal?: AbortSignal) {
  const { data } = await apiClient.get<VideosResponse>('customer/videos', {
    params,
    signal,
  })
  return data
}

export interface VideoDetailResponse {
  status?: 'success' | 'error'
  message?: string
  data?: VideoItem
}

/** One feed item by id, for the listing page. */
export async function fetchVideoById(id: number, signal?: AbortSignal) {
  const { data } = await apiClient.get<VideoDetailResponse>(`customer/videos/${id}`, { signal })
  return data
}

/** A business matched by a search, shown alongside the listing results. */
export interface SearchBrand {
  brand_id: number | null
  seller_id: number | null
  store_name: string
  avatar_url: string
  follower_count: number
}

export interface VideoSearchData {
  videos: VideoItem[]
  brands: SearchBrand[]
}

export interface VideoSearchResponse {
  status?: 'success' | 'error'
  /** Present on an error, e.g. a missing search term. */
  code?: string
  message?: string
  /** The term the API actually searched on. */
  query?: string
  data?: VideoSearchData
}

/** A category offered by the type-ahead. */
export interface SuggestionCategory {
  id: number
  name: string
  slug: string
  /** `null` on every staging record. */
  icon: string | null
}

/**
 * A business offered by the type-ahead.
 *
 * ⚠ `id` is **not unique** — two different brands can share one, because it is
 * the seller id. Key React lists on `brand_id`, and link on `business_id`.
 */
export interface SuggestionBusiness {
  id: number
  business_id: number
  brand_id: number
  name: string
  slug: string
  logo_url: string | null
}

export interface SearchSuggestionsData {
  /** Free-text completions: product titles, brand names and category names. */
  terms: string[]
  categories: SuggestionCategory[]
  businesses: SuggestionBusiness[]
}

export interface SearchSuggestionsResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  query?: string
  data?: SearchSuggestionsData
}

/**
 * Header type-ahead. Public — no bearer token.
 *
 * Supersedes `customer/categories/search`, which returned categories only.
 * With an empty `q` the server returns a default set, which makes this usable
 * to populate the panel before the user has typed anything.
 *
 * ⚠ `limit` fails unsafely, exactly like `customer/recently-viewed`: a value
 * the server cannot read as a positive integer — `abc`, `0`, `-1` — returns
 * **one** row per group rather than a 400. `sanitiseLimit` drops those so the
 * param is omitted and the server default applies.
 */
export async function fetchSearchSuggestions(query: string, limit?: number, signal?: AbortSignal) {
  const safeLimit = limit !== undefined && Number.isInteger(limit) && limit > 0 ? limit : undefined

  const { data } = await apiClient.get<SearchSuggestionsResponse>('search/suggestions', {
    params: { q: query, ...(safeLimit !== undefined && { limit: safeLimit }) },
    signal,
  })
  return data
}

/** `ai` is Ask Wyn, which adds external web cards. `classic` is keyword only. */
export type SearchMode = 'ai' | 'classic'

export interface AiSearchFilters {
  category?: string
  subcategory?: string
  /** e.g. `"product"`. Empty string means any. */
  type?: string
  min_price?: number
  max_price?: number
  shnoupons_only?: boolean
}

export interface AiSearchPayload {
  query: string
  mode: SearchMode
  location?: string
  radius_miles?: number
  filters?: AiSearchFilters
  page?: number
  per_page?: number
  /** `"relevance"` in every verified sample. */
  sort?: string
}

/** What the server actually applied, which is not always what was sent. */
export interface AiAppliedFilters {
  type?: string
  min_price?: number
  max_price?: number
  shnoupons_only?: boolean
  location?: string
  radius_miles?: number
}

/**
 * The Ask Wyn search response.
 *
 * ⚠ This envelope is **flat** — results sit at the top level, not under `data`
 * like every other endpoint in this API.
 */
export interface AiSearchResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  mode?: SearchMode
  query?: string
  total?: number
  page?: number
  per_page?: number
  pages?: number
  sort?: string
  applied_filters?: AiAppliedFilters
  /** Businesses registered with Brags. Full `VideoItem` records. */
  registered_results?: VideoItem[]
  /** External sites. Also full `VideoItem` records, with `is_web_card: true`. */
  external_web_cards?: VideoItem[]
  /** Category names to offer when a search returns little. */
  suggested_searches?: string[]
}

/**
 * Ask Wyn search.
 *
 * Supersedes `customer/videos/search`, which takes no filters, pagination or
 * sort. Public — no bearer token required.
 *
 * The server rejects a request carrying no query, location or filters with
 * `400 missing_query`, so at least one must be supplied.
 */
export async function aiSearch(payload: AiSearchPayload, signal?: AbortSignal) {
  const { data } = await apiClient.post<AiSearchResponse>('search/ai', payload, { signal })
  return data
}

export interface VideoSearchParams {
  /** The search term. The API also accepts `search` as an alias. */
  q: string
  /** Optional place name; the API accepts a location instead of a term. */
  location?: string
}

/** Classic keyword search across listings, web cards and businesses. */
export async function searchVideos(params: VideoSearchParams, signal?: AbortSignal) {
  const { data } = await apiClient.get<VideoSearchResponse>('customer/videos/search', {
    params,
    signal,
  })
  return data
}
