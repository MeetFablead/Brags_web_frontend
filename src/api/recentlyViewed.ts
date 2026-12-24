import type { VideoItem } from '@/api/catalogue'
import { apiClient } from '@/api/client'

/**
 * A recently viewed listing: a full feed item with the view's own fields
 * appended, newest first.
 */
export interface RecentlyViewedItem extends VideoItem {
  /** `"brags"` or `"shnoup"` — which platform the listing was viewed on. */
  platform: string
  /** ISO 8601 with offset. */
  viewed_at: string
}

export interface RecentlyViewedResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  /**
   * True when the list was resolved from a `device_id` rather than a bearer
   * token. A guest still gets a list; it just belongs to this browser.
   */
  is_guest?: boolean
  data?: RecentlyViewedItem[]
}

/**
 * The recently viewed list.
 *
 * Identity comes from the bearer token when signed in, and from `device_id`
 * otherwise. Without either the server returns an empty list rather than an
 * error, so the device id is always sent.
 */
export async function fetchRecentlyViewed(deviceId: string, signal?: AbortSignal) {
  const { data } = await apiClient.get<RecentlyViewedResponse>('customer/recently-viewed', {
    params: { device_id: deviceId },
    signal,
  })
  return data
}

export interface RecordViewPayload {
  video_id: number
  /** Required for a guest; harmless alongside a bearer token. */
  device_id: string
}

/** The view the server recorded. */
export interface RecordViewResult {
  id: number
  video_id: number
  listing_id: number
  type: string
  platform: string
  viewed_at: string
}

export interface RecordViewResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  is_guest?: boolean
  data?: RecordViewResult
}

/**
 * Records that a listing was viewed. The server also accepts `listing_id` as
 * an alias for `video_id`.
 */
export async function recordRecentlyViewed(payload: RecordViewPayload, signal?: AbortSignal) {
  const { data } = await apiClient.post<RecordViewResponse>(
    'customer/recently-viewed',
    payload,
    { signal },
  )
  return data
}
