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
  whatsapp_number: string
  whatsapp_url: string
  has_whatsapp: boolean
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
