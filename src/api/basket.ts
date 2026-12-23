import { apiClient } from '@/api/client'

/**
 * One line in the server-held Basket.
 *
 * The staging basket was empty when this was written, so the field names are
 * unverified. Everything is optional and the record stays open so an unexpected
 * payload is preserved rather than discarded — narrow this once the backend
 * returns a populated basket.
 */
export interface BasketApiItem {
  id?: number | string
  video_id?: number
  quantity?: number
  title?: string
  price?: string
  thumbnail_url?: string
  brand_name?: string
  destination_link?: string
  /** Epoch or ISO timestamp the 60-minute window runs from. */
  added_at?: string | number
  [key: string]: unknown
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
