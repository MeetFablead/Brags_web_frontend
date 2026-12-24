import { apiClient } from '@/api/client'

/**
 * A discount code the consumer can use at the business's own checkout.
 *
 * Money and percentage values arrive as decimal *strings* ("10.00"), not
 * numbers, matching the Basket's totals. Nullable numeric fields mean "no
 * limit" rather than zero — `max_uses: null` is unlimited, not unusable.
 */
export interface Coupon {
  id: number
  code: string
  description: string
  /** `"percentage"` or a fixed-amount type. Unverified beyond percentage. */
  discount_type: string
  /** "10.00" — a percentage when `discount_type` is `"percentage"`. */
  discount_value: string
  /** `null` means unlimited uses. */
  max_uses: number | null
  usage_count: number
  /** `null` means no minimum spend. Decimal string otherwise. */
  minimum_amount: string | null
  maximum_amount: string | null
  /** ISO 8601, UTC. */
  start_date: string
  end_date: string
  /** `"active"` in the sample; other values are treated as not redeemable. */
  status: string
  /** `"all"` in the sample — which listings the code covers. */
  applicable_to: string
  created_by: number
  created_at: string
  updated_at: string
}

export interface CouponsResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: Coupon[]
}

/**
 * The discount codes available to the signed-in consumer. Requires a bearer
 * token — the route returns 401 `jwt_missing` without one.
 */
export async function fetchCoupons(signal?: AbortSignal) {
  const { data } = await apiClient.get<CouponsResponse>('customer/coupons', { signal })
  return data
}

export interface ApplyCouponPayload {
  code: string
  /** The Basket total the discount is calculated against. A number, not a string. */
  cart_total: number
}

/**
 * The result of applying a code.
 *
 * Note the types differ from `Coupon`: here `discount_value` and the money
 * fields are **numbers**, where the coupons list returns decimal strings.
 * That is the server's shape, not a mistake — do not unify them.
 */
export interface AppliedCoupon {
  code: string
  discount_type: string
  discount_value: number
  discount_amount: number
  new_total: number
  cart_total: number
}

export interface ApplyCouponResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: AppliedCoupon
}

/**
 * Applies a discount code to a Basket total. Requires a bearer token.
 *
 * Lives under `checkout/`, not `customer/` — unlike almost every other route
 * in this API. The server does the arithmetic; the client must not recompute
 * the discount, only display what comes back.
 */
export async function applyCoupon(payload: ApplyCouponPayload, signal?: AbortSignal) {
  const { data } = await apiClient.post<ApplyCouponResponse>(
    'checkout/apply-coupon',
    payload,
    { signal },
  )
  return data
}

export interface RemoveCouponPayload {
  code: string
}

/**
 * The cleared state after a removal.
 *
 * Every field is zeroed and `code` comes back `null`, so this carries no usable
 * figures — it confirms the removal rather than describing a basket. Do not
 * display `new_total` from this response: it is `0`, not the real total, and
 * the brief forbids showing £0.00.
 */
export interface RemovedCoupon {
  code: string | null
  discount_type: string
  discount_value: number
  discount_amount: number
  new_total: number
  cart_total: number
}

export interface RemoveCouponResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: RemovedCoupon
}

/**
 * Removes the applied discount code. Requires a bearer token.
 *
 * Sits under `checkout/` beside `apply-coupon`, and takes the code to remove
 * rather than clearing blindly.
 *
 * The route accepts **both DELETE and POST** with an identical body and
 * response (verified against staging: any other verb returns
 * `"Supported methods: POST, DELETE"`). DELETE is used here because it states
 * the intent. The payload travels in the request body, which DELETE takes
 * under `data` in Axios — not as a second argument.
 *
 * If a proxy or WAF in front of the API ever strips DELETE request bodies —
 * some do — switch this one call to `apiClient.post` with the payload passed
 * positionally. Nothing else has to change.
 */
export async function removeCoupon(payload: RemoveCouponPayload, signal?: AbortSignal) {
  const { data } = await apiClient.delete<RemoveCouponResponse>('checkout/remove-coupon', {
    data: payload,
    signal,
  })
  return data
}

/**
 * Whether a code can be used right now.
 *
 * There is no server-side "validate" or "apply" route, so this is the only
 * eligibility check available to the client. It is deliberately permissive:
 * a field it cannot read does not disqualify the code, because hiding a valid
 * discount is worse than showing one the business later declines.
 */
export function isCouponRedeemable(coupon: Coupon, now: number = Date.now()): boolean {
  if (coupon.status !== 'active') return false

  const start = Date.parse(coupon.start_date)
  if (!Number.isNaN(start) && now < start) return false

  const end = Date.parse(coupon.end_date)
  if (!Number.isNaN(end) && now > end) return false

  if (coupon.max_uses !== null && coupon.usage_count >= coupon.max_uses) return false

  return true
}

/**
 * Finds the coupon a product advertises.
 *
 * A product carries its Shnoupon as `shnoupon_code` on the feed item; that
 * string is the coupon's `code`. This is the real link between a product and a
 * discount — `applicable_to` is `"all"` on every coupon staging returns and so
 * distinguishes nothing. Matching is case-insensitive because codes are shown
 * and typed in upper case but stored as entered.
 */
export function findCouponByCode(
  coupons: Coupon[],
  code: string | null | undefined,
): Coupon | undefined {
  if (!code) return undefined
  const wanted = code.trim().toUpperCase()
  return coupons.find((coupon) => coupon.code.trim().toUpperCase() === wanted)
}

/** "10% off" or "£5.00 off", from the two discount fields. */
export function formatCouponValue(coupon: Coupon): string {
  const amount = Number(coupon.discount_value)
  if (!Number.isFinite(amount) || amount <= 0) return coupon.description || 'Discount'
  if (coupon.discount_type === 'percentage') {
    // Trim a trailing ".00" so "10.00" reads as "10% off".
    return `${String(amount)}% off`
  }
  return `£${amount.toFixed(2)} off`
}
