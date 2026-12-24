import type { VideoItem } from '@/api/catalogue'
import { apiClient } from '@/api/client'

/**
 * One line in the server-held Basket.
 *
 * It is a full feed item — the same record the discovery endpoints return —
 * with the basket-specific fields appended. `id` is the video id, so no
 * separate `video_id` is sent on a line.
 */
export interface BasketApiItem extends VideoItem {
  quantity: number
  /** Unix seconds — multiply by 1000 for a JS timestamp. */
  basket_added_at: number
  /** ISO 8601 with offset. */
  expires_at: string
  time_remaining_seconds: number
  coupon_code: string | null
  is_coupon_applied: boolean
  /** Pre-formatted, e.g. "0.00". */
  discount_amount: string
  discount_value: number
  discount_type: string | null
  /** Line total, pre-formatted. */
  item_total: string
}

/** A coupon applied to the basket. Shape unverified — `null` in every sample. */
export interface BasketCoupon {
  code?: string
  discount?: string
  [key: string]: unknown
}

/**
 * Money values arrive as pre-formatted decimal strings ("0.00"), not numbers.
 * `subtotal` and `sub_total` carry the same value under two names.
 */
export interface BasketResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: BasketApiItem[]
  subtotal?: string
  sub_total?: string
  vat_amount?: string
  total?: string
  cart_id?: string
  is_coupon_applied?: boolean
  discount_amount?: string
  applied_coupon?: BasketCoupon | null
  applied_coupons?: BasketCoupon[]
}

/** The signed-in consumer's shared Basket. Requires a bearer token. */
export async function fetchBasket(signal?: AbortSignal) {
  const { data } = await apiClient.get<BasketResponse>('customer/basket', { signal })
  return data
}

export interface AddBasketItemPayload {
  video_id: number
  quantity: number
  /**
   * Which platform the item was added from. The server echoes it back as
   * `"brags"`, so the numeric value is an identifier, not a flag.
   */
  platform: number
}

/** The authoritative 60-minute window, as the server records it. */
export interface BasketLineMeta {
  video_id: number
  quantity: number
  /** `"brags"` or `"shnoup"`. */
  platform: string
  /** Unix seconds — multiply by 1000 for a JS timestamp. */
  basket_added_at: number
  /** ISO 8601 with offset. */
  expires_at: string
  /** Seconds left when the response was produced, normally 3600. */
  time_remaining_seconds: number
}

export interface AddBasketItemResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: BasketLineMeta
}

/** Brags is platform 1; Shnoup publishes under its own id. */
export const BRAGS_PLATFORM_ID = 1

/**
 * Adds one listing to the Basket. Requires a bearer token.
 *
 * The endpoint takes multipart form data, not JSON. The Content-Type header is
 * left unset so the browser adds the multipart boundary itself.
 */
export async function addBasketItem(payload: AddBasketItemPayload, signal?: AbortSignal) {
  const body = new FormData()
  body.append('video_id', String(payload.video_id))
  body.append('quantity', String(payload.quantity))
  body.append('platform', String(payload.platform))

  const { data } = await apiClient.post<AddBasketItemResponse>('customer/basket', body, {
    headers: { 'Content-Type': 'multipart/form-data' },
    signal,
  })
  return data
}

export interface RemoveBasketItemPayload {
  video_id: number
}

export interface RemoveBasketItemResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
}

/**
 * Removes one line from the Basket. The payload travels in the request body,
 * which DELETE takes under `data` in Axios — not as a second argument.
 */
export async function removeBasketItem(
  payload: RemoveBasketItemPayload,
  signal?: AbortSignal,
) {
  const { data } = await apiClient.delete<RemoveBasketItemResponse>('customer/basket', {
    data: payload,
    signal,
  })
  return data
}

export interface MergeBasketLine {
  video_id: number
  quantity: number
}

export interface MergeBasketPayload {
  items: MergeBasketLine[]
  /** `"brags"` or `"shnoup"` — a name here, unlike the add endpoint's id. */
  platform: string
}

export interface MergeBasketResponse extends BasketResponse {
  /** How many guest lines were taken into the account's Basket. */
  merged_count?: number
  /**
   * Lines whose 60-minute window had already closed, so they went to the
   * Wishlist instead (brief §06).
   */
  moved_to_wishlist_count?: number
}

/** The platform name this client publishes under. */
export const BRAGS_PLATFORM_NAME = 'brags'

/**
 * Folds a guest's locally held Basket into the account's on sign-in, and
 * returns the merged Basket in full. Requires a bearer token.
 */
export async function mergeBasket(payload: MergeBasketPayload, signal?: AbortSignal) {
  const { data } = await apiClient.post<MergeBasketResponse>(
    'customer/basket/merge',
    payload,
    { signal },
  )
  return data
}
