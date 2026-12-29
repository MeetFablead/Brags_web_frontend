import type { VideoItem } from '@/api/catalogue'
import { apiClient } from '@/api/client'

/**
 * One item the consumer has marked as purchased.
 *
 * Staging returned an empty `data` array when this was written, so the extra
 * fields are unverified. The core is typed as a full feed item because that is
 * what the Basket's lines turned out to be — the same record the discovery
 * endpoints return, with list-specific fields appended — and Basket, Wishlist
 * and this route are built the same way. The timestamps are optional so an
 * absent field is not a type error; narrow this once the backend returns a
 * populated list.
 */
export interface PurchasedApiItem extends VideoItem {
  /** Unix seconds, by analogy with the Basket's `basket_added_at`. */
  purchased_at?: number | string
  marked_at?: number | string
  platform?: string
}

export interface PurchasedResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: PurchasedApiItem[]
}

/**
 * The signed-in consumer's purchase history. Requires a bearer token.
 *
 * Marking a purchase is a self-declaration, not a verified transaction
 * (brief §06) — the backend only stores what the consumer claimed.
 */
export async function fetchPurchasedItems(signal?: AbortSignal) {
  const { data } = await apiClient.get<PurchasedResponse>('customer/purchased-items', {
    signal,
  })
  return data
}

export interface MarkPurchasedPayload {
  video_id: number
}

/**
 * No `data` — the success message is the whole payload: "Item successfully
 * moved to My SHNOUPs."
 */
export interface MarkPurchasedResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
}

/**
 * Marks a listing as purchased.
 *
 * This is a *move*, not a copy: the wording of the success message says the
 * item leaves the Basket for My SHNOUPs, so the caller must not also send a
 * Basket delete — it would be deleting a line the server has already taken.
 * Reloading the Basket afterwards is what reconciles totals.
 */
export async function markPurchasedItem(payload: MarkPurchasedPayload, signal?: AbortSignal) {
  const { data } = await apiClient.post<MarkPurchasedResponse>(
    'customer/purchased-items',
    payload,
    { signal },
  )
  return data
}

export interface RemovePurchasedPayload {
  video_id: number
}

/** No `data` — the message is the whole payload: "Item removed from My SHNOUPs." */
export interface RemovePurchasedResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
}

/**
 * Deletes one record from the purchase history. Requires a bearer token.
 *
 * The payload travels in the request body, which DELETE takes under `data` in
 * Axios — not as a second argument.
 */
export async function removePurchasedItem(payload: RemovePurchasedPayload, signal?: AbortSignal) {
  const { data } = await apiClient.delete<RemovePurchasedResponse>('customer/purchased-items', {
    data: payload,
    signal,
  })
  return data
}
