import { findCouponByCode, formatCouponValue } from '@/api/coupons'
import { useAppDispatch, useAppSelector } from '@/store'
import { couponCopied, selectCopiedCoupon, selectRedeemableCoupons } from '@/store/couponsSlice'
import { FaCheck, FaRegCopy } from 'react-icons/fa6'

interface ItemCouponsProps {
  listingId: string
  /** The product's own `shnoupon_code`; the only real link to a coupon. */
  shnouponCode?: string
}

/**
 * The discount codes available on one Basket item.
 *
 * Copy only. Brags does not take payment, so a code is redeemed at the
 * business's own checkout — there is nothing to apply here, and no total for
 * it to change.
 */
export function ItemCoupons({ shnouponCode }: ItemCouponsProps) {
  const dispatch = useAppDispatch()
  const copied = useAppSelector(selectCopiedCoupon)
  const redeemable = useAppSelector(selectRedeemableCoupons)

  // Only the code this product actually advertises. `applicable_to` is "all"
  // on every coupon staging returns, so filtering on it would put every code
  // on every item.
  const match = findCouponByCode(redeemable, shnouponCode)
  const coupons = match ? [match] : []

  if (coupons.length === 0) return null

  // True once one of this item's codes has been copied.
  const justCopied = coupons.some((coupon) => coupon.code === copied)

  const copy = (code: string) => {
    void navigator.clipboard?.writeText(code).catch(() => {
      // Clipboard access can be refused; the code is on screen either way.
    })
    dispatch(couponCopied(code))
  }

  return (
    <>
      <ul aria-label="Available discount codes" className="mt-1.5 flex flex-wrap gap-1.5">
        {coupons.map((coupon) => {
          const isCopied = copied === coupon.code
          return (
            <li key={coupon.id}>
              <button
                type="button"
                onClick={() => copy(coupon.code)}
                title={coupon.description || undefined}
                aria-label={`Copy discount code ${coupon.code}, ${formatCouponValue(coupon)}`}
                className="border-shnoupon text-shnoupon-ink hover:bg-shnoupon/10 flex items-center gap-1.5 rounded-full border border-dashed bg-white py-1 pr-2.5 pl-2 text-[11px] font-semibold transition"
              >
                {isCopied ? (
                  <FaCheck className="h-2.5 w-2.5 text-green-600" aria-hidden="true" />
                ) : (
                  <FaRegCopy className="text-shnoupon h-2.5 w-2.5" aria-hidden="true" />
                )}
                <span className="tracking-wide">{coupon.code}</span>
                <span className="font-medium opacity-70">
                  {isCopied ? 'Copied' : formatCouponValue(coupon)}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      {/*
        The handwritten prompt from the Shnoupon design. Hidden once a code has
        been copied, since the instruction has been followed. aria-hidden keeps
        it out of the accessibility tree: each chip already says "Copy discount
        code ..." in its own label, so a screen reader would only hear it twice.
      */}
      {!justCopied && (
        <p
          aria-hidden="true"
          className="font-script text-shnoupon-ink mt-1 flex items-start gap-1.5 text-[19px] leading-tight"
        >
          <svg
            viewBox="0 0 12 22"
            className="mt-1 h-6 w-3.5 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 21V3" />
            <path d="M2 7 6 2.5 10 7" />
          </svg>
          Tap to copy your discount code!
        </p>
      )}
    </>
  )
}
