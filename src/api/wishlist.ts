import type { VideoItem } from '@/api/catalogue'
import { apiClient } from '@/api/client'

/**
 * One saved item.
 *
 * ⚠ Every feed field is optional here, and deliberately so. This was first
 * typed as a full `VideoItem` by analogy with the Basket, whose lines really
 * are complete feed records — but the staging wishlist was empty at the time,
 * so that was a guess. A populated wishlist showed it was wrong: rows came
 * back without `title`, `thumbnail_url` or `brand_name`, which rendered every
 * saved item as "Untitled listing" over a blank tile. The server may also nest
 * the listing under `video`/`listing`/`item`/`product` instead of flattening
 * it, so {@link wishlistRowToVideoItem} handles both and the slice re-fetches
 * anything still missing a title.
 *
 * Do not re-widen this to `extends VideoItem`: that only makes the compiler
 * promise fields the endpoint does not send.
 */
export interface WishlistApiItem extends Partial<VideoItem> {
  /** The saved listing's id, when the row's own `id` is the wishlist row id. */
  video_id?: number | string
  listing_id?: number | string
  /** `'listing'` or `'web_card'`, as returned by the add/remove endpoints. */
  type?: string
  /** Unix seconds, by analogy with the Basket's `basket_added_at`. */
  wishlist_added_at?: number
  saved_at?: number | string
  /** The listing itself, when the server nests it rather than flattening it. */
  video?: Partial<VideoItem> | null
  listing?: Partial<VideoItem> | null
  item?: Partial<VideoItem> | null
  product?: Partial<VideoItem> | null
}

/** The `type` values the API uses for an external web card. */
const WEB_CARD_TYPES = new Set(['web_card', 'web-card', 'webcard', 'web'])

/** The first value that is neither null nor undefined. */
function firstDefined<T>(...values: (T | null | undefined)[]): T | undefined {
  return values.find((value) => value !== undefined && value !== null)
}

/**
 * Flattens a wishlist row into the feed record the listing mapper expects.
 *
 * Two things vary and both are handled: the listing may be nested under one of
 * several keys, and the row's own `id` may be the *wishlist row* id rather
 * than the listing id. Getting the latter wrong is not just cosmetic — it is
 * the id used to link to the detail page, to move the item to the Basket, to
 * unsave it, and to decide whether a card elsewhere shows a filled heart — so
 * an explicit `video_id`/`listing_id` always wins over `id`.
 *
 * Returns `undefined` when no id can be found, since there is nothing useful
 * to render or address without one.
 */
export function wishlistRowToVideoItem(row: WishlistApiItem): VideoItem | undefined {
  const nested = row.video ?? row.listing ?? row.item ?? row.product ?? undefined

  const id = firstDefined(nested?.id, row.video_id, row.listing_id, row.id)
  if (id === undefined || id === '') return undefined

  // Nested values win: when the server sends both, the nested object is the
  // listing and the outer one is the wishlist row wrapped around it.
  const merged = { ...row, ...nested } as Partial<VideoItem>

  return {
    ...merged,
    id: Number(id),
    is_web_card: merged.is_web_card ?? (row.type ? WEB_CARD_TYPES.has(row.type) : undefined),
  } as VideoItem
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
export async function addWishlistItem(payload: WishlistItemPayload, signal?: AbortSignal) {
  const { data } = await apiClient.post<WishlistMutationResponse>('customer/wishlist', payload, {
    signal,
  })
  return data
}

/**
 * Unsaves a listing. The payload travels in the request body, which DELETE
 * takes under `data` in Axios — not as a second argument.
 */
export async function removeWishlistItem(payload: WishlistItemPayload, signal?: AbortSignal) {
  const { data } = await apiClient.delete<WishlistMutationResponse>('customer/wishlist', {
    data: payload,
    signal,
  })
  return data
}
