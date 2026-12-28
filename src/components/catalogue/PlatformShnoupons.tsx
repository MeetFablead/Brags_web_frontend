import {
  discountKey,
  formatShnouponValue,
  isListedShnoupon,
  isShnouponActive,
  type Shnoupon,
} from '@/api/shnoupons'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import { selectBrowseVideos, selectBrowseVideosStatus } from '@/store/catalogueSlice'
import {
  clearRevealError,
  clearShnouponsError,
  loadShnoupons,
  revealShnouponCode,
  selectShnouponCopiedCode,
  selectShnouponRevealError,
  selectShnouponRevealingId,
  selectShnoupons,
  selectShnouponsError,
  selectShnouponsStatus,
  shnouponCopied,
} from '@/store/shnouponsSlice'
import { useEffect, useMemo } from 'react'
import { FaCheck, FaCopy, FaLock } from 'react-icons/fa6'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function formatEnds(shnoupon: Shnoupon): string | null {
  const end = Date.parse(shnoupon.end_date)
  return Number.isNaN(end) ? null : `Ends ${dateFormat.format(end)}`
}

/**
 * Whether to render this section at all.
 *
 * ⚠ OFF deliberately. `GET shnoupons` returns offers that have no listing
 * behind them — revealing one fails with "Shnoupon listing not found." — and
 * the payload carries **no listing reference of any kind**: no `video_id`, no
 * `listing_id`, and no query parameter or sub-route exposes one (probed:
 * `?listed=1`, `?with_listing=1`, `?include=listing`, `shnoupons/{id}`,
 * `shnoupons/{id}/listing` — all either ignored or 404).
 *
 * Joining on discount type and value was tried and is NOT safe: two unrelated
 * offers worth the same amount collide, which put a bogus "15% off / new
 * coupon" card on the page. There is no client-side signal that separates a
 * real offer from an orphan.
 *
 * Restore by flipping this to `true` once the API returns the listing id —
 * `isListedShnoupon` can then match on that instead of the discount key. The
 * product-attached Shnoupons further down the page are unaffected and still
 * show; those come from the listings feed, so they are real by construction.
 */
const SHOW_PLATFORM_SHNOUPONS = false

interface PlatformShnouponsProps {
  /** Opens the sign-in prompt; revealing a code needs a bearer token. */
  onRequireSignIn: () => void
}

/**
 * The platform's own Shnoupons, from `GET shnoupons`.
 *
 * Distinct from the offers below it on the page: those are feed items that
 * advertise a `shnoupon_code`, while these are standalone offers that keep
 * their code hidden until it is revealed.
 */
export function PlatformShnoupons({ onRequireSignIn }: PlatformShnouponsProps) {
  const dispatch = useAppDispatch()
  const signedIn = useAppSelector(selectIsAuthenticated)
  const shnoupons = useAppSelector(selectShnoupons)
  const status = useAppSelector(selectShnouponsStatus)
  const error = useAppSelector(selectShnouponsError)
  const revealingId = useAppSelector(selectShnouponRevealingId)
  const revealError = useAppSelector(selectShnouponRevealError)
  const copiedCode = useAppSelector(selectShnouponCopiedCode)
  const videos = useAppSelector(selectBrowseVideos)
  const videosStatus = useAppSelector(selectBrowseVideosStatus)

  useEffect(() => {
    // No request while the section is off: nothing would be rendered with it.
    if (!SHOW_PLATFORM_SHNOUPONS) return
    const promise = dispatch(loadShnoupons())
    return () => promise.abort()
  }, [dispatch])

  /*
   * Which discounts a real listing actually advertises. `GET shnoupons` gives
   * no listing reference, so this is the only join available — see
   * `isListedShnoupon`.
   */
  const listedKeys = useMemo(() => {
    const keys = new Set<string>()
    for (const item of videos) {
      if (!item.shnoupon_code?.trim()) continue
      const key = discountKey(item.shnoupon_discount_type, item.shnoupon_discount_value)
      if (key !== null) keys.add(key)
    }
    return keys
  }, [videos])

  // The feed is what says which offers are real, so nothing is filtered out
  // until it has arrived — otherwise the section would blank on a slow load.
  const feedReady = videosStatus === 'succeeded'

  const active = useMemo(() => {
    // An expired offer is noise: this list is public and not filtered server-side.
    const live = shnoupons.filter((item) => isShnouponActive(item))
    if (!feedReady) return live
    // An offer with no listing behind it cannot be revealed at all, so it is
    // not shown rather than failing when the consumer presses it.
    return live.filter((item) => isListedShnoupon(item, listedKeys))
  }, [shnoupons, feedReady, listedKeys])

  const reveal = (shnoupon: Shnoupon) => {
    if (!signedIn) {
      onRequireSignIn()
      return
    }
    void dispatch(revealShnouponCode(shnoupon.id))
  }

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      dispatch(shnouponCopied(code))
    } catch {
      // Clipboard access can be denied; the code is on screen to copy by hand.
    }
  }

  const isLoading = (status === 'loading' || !feedReady) && shnoupons.length === 0

  // See SHOW_PLATFORM_SHNOUPONS: the list cannot be trusted yet.
  if (!SHOW_PLATFORM_SHNOUPONS) return null

  // Nothing loaded, nothing failed, nothing live — the section has no purpose.
  if (!isLoading && error === null && active.length === 0) return null

  return (
    <section aria-labelledby="platform-shnoupons" className="mb-6">
      <h2 id="platform-shnoupons" className="text-navy-800 mb-3 text-[15px] font-extrabold">
        Shnoupons from Brags
      </h2>

      {error !== null && (
        <div
          role="alert"
          className="mb-3 flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700"
        >
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => void dispatch(loadShnoupons())}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => dispatch(clearShnouponsError())}
            className="font-semibold underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {revealError !== null && (
        <div
          role="alert"
          className="mb-3 flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700"
        >
          <span className="flex-1">{revealError}</span>
          <button
            type="button"
            onClick={() => dispatch(clearRevealError())}
            className="font-semibold underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {isLoading ? (
        <ul aria-busy="true" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((key) => (
            <li
              key={key}
              className="animate-pulse space-y-3 rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="h-4 w-1/3 rounded bg-slate-200" />
              <div className="h-3 w-2/3 rounded bg-slate-100" />
              <div className="h-8 w-full rounded bg-slate-100" />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {active.map((shnoupon) => {
            const ends = formatEnds(shnoupon)
            const busy = revealingId === shnoupon.id
            // `is_revealed` alone is not enough: the code must actually be here.
            const unlocked = shnoupon.is_revealed && shnoupon.code !== null
            const justCopied = shnoupon.code !== null && shnoupon.code === copiedCode

            return (
              <li
                key={shnoupon.id}
                className="border-shnoupon/40 flex flex-col gap-2 rounded-xl border bg-white p-4"
              >
                <p className="text-shnoupon-ink text-[16px] font-extrabold">
                  {formatShnouponValue(shnoupon)}
                </p>
                <p className="text-[12px] text-slate-600">{shnoupon.description}</p>

                {shnoupon.minimum_amount !== null && (
                  <p className="text-[11px] text-slate-500">
                    Minimum spend £{shnoupon.minimum_amount}
                  </p>
                )}

                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => void copy(shnoupon.code as string)}
                    className="border-shnoupon text-shnoupon-ink hover:bg-shnoupon/10 mt-auto flex items-center justify-center gap-2 rounded-lg border border-dashed px-3 py-2 text-[13px] font-bold tracking-wide transition"
                  >
                    {justCopied ? (
                      <>
                        <FaCheck className="h-3 w-3" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <FaCopy className="h-3 w-3" aria-hidden="true" />
                        {shnoupon.code}
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => reveal(shnoupon)}
                    disabled={busy}
                    aria-busy={busy || undefined}
                    className="bg-navy-700 hover:bg-navy-800 mt-auto flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-[13px] font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <FaLock className="h-3 w-3" aria-hidden="true" />
                    {busy ? 'Revealing...' : signedIn ? 'Reveal code' : 'Sign in to reveal'}
                  </button>
                )}

                {ends && <p className="text-[11px] text-slate-400">{ends}</p>}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
