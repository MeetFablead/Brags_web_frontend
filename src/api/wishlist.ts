import type { VideoItem } from '@/api/catalogue'
import { apiClient } from '@/api/client'

/**
 * One saved item.
 *
 * The staging wishlist was empty when this was written, so the extra fields are
 * unverified. The core is typed as a full feed item because that is what the
 * Basket's lines turned out to be — the same record the discovery endpoints
 * return, with the list-specific fields appended — and the two endpoints are
 * built the same way. The timestamps are optional so an absent field is not a
 * type error; narrow this once the backend returns a populated wishlist.
 */
export interface WishlistApiItem extends VideoItem {
  /** Unix seconds, by analogy with the Basket's `basket_added_at`. */
  wishlist_added_at?: number
  saved_at?: number | string
}

export interface WishlistResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: WishlistApiItem[]
}

/** The signed-in consumer's shared Wishlist. Requires a bearer token. */
export async function fetchWishlist(signal?: AbortSignal) {
  const { data } = await apiClient.get<WishlistResponse>('customer/wishlist', { signal })
  return data
}

export interface WishlistItemPayload {
  video_id: number
}

/** Kept for callers that spell out the add payload. */
export type AddWishlistItemPayload = WishlistItemPayload

/** What was saved or unsaved. `type` distinguishes a listing from a web card. */
export interface WishlistItemResult {
  type: string
  video_id: number
}

export type AddWishlistItemResult = WishlistItemResult

export interface WishlistMutationResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: WishlistItemResult
}

export type AddWishlistItemResponse = WishlistMutationResponse

/**
 * Saves a listing. Unlike the Basket's add, this takes JSON and carries no
 * platform or quantity — just the video id.
 */
export async function addWishlistItem(
  payload: WishlistItemPayload,
  signal?: AbortSignal,
) {
  const { data } = await apiClient.post<WishlistMutationResponse>(
    'customer/wishlist',
    payload,
    { signal },
  )
  return data
}

/**
 * Unsaves a listing. The payload travels in the request body, which DELETE
 * takes under `data` in Axios — not as a second argument.
 */
export async function removeWishlistItem(
  payload: WishlistItemPayload,
  signal?: AbortSignal,
) {
  const { data } = await apiClient.delete<WishlistMutationResponse>('customer/wishlist', {
    data: payload,
    signal,
  })
  return data
}
