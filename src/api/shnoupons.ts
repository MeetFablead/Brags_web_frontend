import { apiClient } from '@/api/client'

/**
 * A platform Shnoupon.
 *
 * ⚠ Not the same record as a `Coupon` from `customer/coupons`. This list is
 * public and withholds the code until it is revealed; `customer/coupons` is
 * the signed-in customer's own wallet and always carries `code`. The two share
 * field *names* but not a source, so do not mix them in one array.
 */
export interface Shnoupon {
  id: number
  /**
   * `null` until the offer is revealed. A guest, and a signed-in customer who
   * has not revealed it, both see `null` — never render this without checking.
   */
  code: string | null
  is_revealed: boolean
  /** Human-readable summary, e.g. "10% OFF". */
  description: string
  /** `percentage` or `fixed`. */
  discount_type: string
  /** ⚠ A decimal *string*, e.g. "10.00" — not a number. */
  discount_value: string
  minimum_amount: string | null
  maximum_amount: string | null
  /** ISO 8601 with offset, e.g. "2026-12-23T15:44:00+05:30". */
  start_date: string
  end_date: string
}

export interface ShnouponsPagination {
  current_page: number
  per_page: number
  total: number
  last_page: number
}

export interface ShnouponsData {
  shnoupons: Shnoupon[]
  pagination: ShnouponsPagination
}

export interface ShnouponsResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: ShnouponsData
}

/** Pagination controls. Both are echoed back in `pagination` (verified). */
export interface ShnouponsParams {
  page?: number
  per_page?: number
}

/**
 * Lists the platform's Shnoupons.
 *
 * Public — no bearer token, which is what lets a guest browse the offers.
 * Supported methods: `GET, HEAD` (verified; despite being requested as PUT,
 * every other verb returns 405).
 */
export async function fetchShnoupons(params?: ShnouponsParams, signal?: AbortSignal) {
  const { data } = await apiClient.get<ShnouponsResponse>('shnoupons', {
    ...(params && { params }),
    signal,
  })
  return data
}

/** What the reveal returns. Only `code` is actually needed by the caller. */
export interface RevealedShnoupon {
  id?: number
  code?: string | null
  is_revealed?: boolean
}

export interface RevealShnouponResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: RevealedShnoupon
}

/**
 * Reveals one Shnoupon's code.
 *
 * Requires a bearer token — unauthenticated calls return `jwt_missing`, which
 * is why the UI gates this behind the sign-in prompt. Supported methods:
 * `POST` only (verified) on `shnoupons/{id}/reveal`; the route takes no body.
 *
 * ⚠ The success payload has not been observed against a real account, so
 * `data` is typed loosely. The caller falls back to re-reading the list if no
 * `code` comes back, which is correct whatever the exact shape turns out to be.
 */
export async function revealShnoupon(id: number, signal?: AbortSignal) {
  const { data } = await apiClient.post<RevealShnouponResponse>(
    `shnoupons/${encodeURIComponent(String(id))}/reveal`,
    undefined,
    { signal },
  )
  return data
}

/** "10% off" or "£5.00 off", from the string the API sends. */
export function formatShnouponValue(shnoupon: Shnoupon): string {
  const amount = Number(shnoupon.discount_value)
  if (!Number.isFinite(amount) || amount <= 0) {
    // Fall back to the server's own copy rather than inventing a figure.
    return shnoupon.description || 'Shnoupon'
  }

  return shnoupon.discount_type === 'percentage'
    ? `${amount % 1 === 0 ? amount : amount.toFixed(2)}% off`
    : `£${amount.toFixed(2)} off`
}

/** Whether the offer is live right now, by its own start and end dates. */
export function isShnouponActive(shnoupon: Shnoupon, now = Date.now()): boolean {
  const start = Date.parse(shnoupon.start_date)
  const end = Date.parse(shnoupon.end_date)
  if (!Number.isNaN(start) && now < start) return false
  if (!Number.isNaN(end) && now > end) return false
  return true
}
