import { getApiErrorMessage } from '@/api/client'
import { reportBrand } from '@/api/brands'
import { PageHeader } from '@/components/layout/PageHeader'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  loadSellerOptions,
  selectSellerOptions,
  selectSellerOptionsStatus,
} from '@/store/brandsSlice'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FaCheck, FaSpinner } from 'react-icons/fa6'

/**
 * Screen — Report a Seller.
 *
 * Opened from a seller profile with `?seller=<brand id>&name=<store name>`, or
 * cold from a support link, in which case the dropdown is the only way in.
 */
export function ReportSellerPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const signedIn = useAppSelector((state) => state.auth.user !== null)
  const options = useAppSelector(selectSellerOptions)
  const optionsStatus = useAppSelector(selectSellerOptionsStatus)

  const initialId = (params.get('seller') ?? '').trim()
  const initialName = (params.get('name') ?? '').trim()

  const [sellerId, setSellerId] = useState('')
  const [reason, setReason] = useState('')
  const [comments, setComments] = useState('')
  const [touched, setTouched] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (!signedIn) return
    const promise = dispatch(loadSellerOptions())
    return () => promise.abort()
  }, [dispatch, signedIn])

  /**
   * The list the dropdown shows.
   *
   * If the request failed, or returned nothing, and we arrived from a specific
   * seller profile, that seller is inserted so the report can still be filed.
   */
  const choices = useMemo(() => {
    const byId = options.some((option) => option.id === initialId)
    const byName =
      initialName.length > 0 &&
      options.some((option) => option.name.toLowerCase() === initialName.toLowerCase())
    if (initialId && initialName && !byId && !byName) {
      return [{ id: initialId, name: initialName }, ...options]
    }
    return options
  }, [options, initialId, initialName])

  // Pre-select: by id, then by name, then the first seller in the list.
  useEffect(() => {
    if (sellerId || choices.length === 0) return
    const byId = choices.find((option) => option.id === initialId)
    const byName = choices.find(
      (option) => initialName && option.name.toLowerCase() === initialName.toLowerCase(),
    )
    setSellerId((byId ?? byName ?? choices[0]).id)
  }, [choices, initialId, initialName, sellerId])

  const loading = optionsStatus === 'idle' || optionsStatus === 'loading'
  const sellerError = touched && !sellerId ? 'Please select a seller' : null
  const reasonError = touched && !reason.trim() ? 'Please enter a reason' : null

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (!sellerId || !reason.trim() || submitting) return

    setError(null)
    setSubmitting(true)
    try {
      const res = await reportBrand(sellerId, {
        reason: reason.trim(),
        // Always sent; "" when the customer left the box blank.
        details: comments.trim(),
      })
      if (res?.status === 'error') {
        setError(res.message ?? 'Could not submit report. Please try again.')
        return
      }
      setSent(true)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not submit report. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-[640px] px-4 py-10 text-center">
        <span className="text-accent-500 bg-tile mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full">
          <FaCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="text-navy-800 text-lg font-extrabold">
          Report submitted. Thank you for helping keep Brags safe.
        </h1>
        <p className="mt-2 text-[13px] text-slate-500">
          Our moderation team reviews every report. We will not share your details with the seller.
        </p>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="bg-accent-500 hover:bg-accent-600 mt-6 rounded-full px-6 py-2.5 text-[13px] font-bold text-white transition"
        >
          Go back
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[640px] px-4 py-6">
      <PageHeader
        title="Report a Seller"
        subtitle="Your report helps keep Brags &amp; Shnoup safe for everyone."
        crumbs={[{ label: 'Report a Seller' }]}
      />

      {!signedIn ? (
        <p className="bg-tile text-navy-800 rounded-lg px-4 py-3 text-[13px] font-medium">
          Please{' '}
          <Link to="/signin" className="font-bold underline underline-offset-2">
            sign in
          </Link>{' '}
          to report a seller, so we can keep you updated on it.
        </p>
      ) : (
        <form onSubmit={submit} className="rounded-xl border border-slate-200 bg-white p-5">
          <label className="block">
            <span className="text-[13px] font-semibold text-slate-700">Seller Name</span>
            {loading && choices.length === 0 ? (
              <div className="mt-1.5 h-11 w-full animate-pulse rounded-lg bg-slate-100" />
            ) : (
              <select
                value={sellerId}
                onChange={(e) => setSellerId(e.target.value)}
                disabled={submitting}
                aria-invalid={sellerError !== null}
                className="focus:border-accent-500 mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 text-[13px] outline-none disabled:bg-slate-50"
              >
                <option value="">Select a seller</option>
                {choices.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            )}
            {sellerError && (
              <span className="mt-1 block text-[12px] font-medium text-red-600">{sellerError}</span>
            )}
          </label>

          <label className="mt-4 block">
            <span className="text-[13px] font-semibold text-slate-700">Reason for reporting</span>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason for report"
              disabled={submitting}
              aria-invalid={reasonError !== null}
              className="focus:border-accent-500 mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 text-[13px] outline-none disabled:bg-slate-50"
            />
            {reasonError && (
              <span className="mt-1 block text-[12px] font-medium text-red-600">{reasonError}</span>
            )}
          </label>

          <label className="mt-4 block">
            <span className="text-[13px] font-semibold text-slate-700">
              Comments <span className="text-slate-400">(optional)</span>
            </span>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={4}
              placeholder="Add additional comments"
              disabled={submitting}
              className="focus:border-accent-500 mt-1.5 w-full resize-none rounded-lg border border-slate-300 p-3 text-[13px] outline-none disabled:bg-slate-50"
            />
          </label>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="bg-navy-700 hover:bg-navy-800 mt-5 flex w-full items-center justify-center gap-2 rounded-full py-3 text-[13px] font-bold text-white transition disabled:cursor-default disabled:opacity-60"
          >
            {submitting && <FaSpinner className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>
      )}
    </div>
  )
}
