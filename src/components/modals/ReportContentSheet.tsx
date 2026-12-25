import { getApiErrorMessage } from '@/api/client'
import { reportBrand, reportVideo } from '@/api/brands'
import { Modal } from '@/components/modals/Modal'
import { useAppSelector } from '@/store'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaCheck, FaFlag, FaSpinner } from 'react-icons/fa6'

const REASONS = [
  'Inaccurate or misleading information',
  'The price or offer is wrong',
  'The external website does not work',
  'Prohibited or unsafe item',
  'Copyright or trademark infringement',
  'Something else',
]

/** What is being reported: a seller's storefront, or one listing. */
export type ReportTarget = { kind: 'brand' | 'listing'; id: string }

interface ReportContentSheetProps {
  open: boolean
  onClose: () => void
  /** What is being reported, e.g. "Wireless Headphones". */
  subject: string
  target: ReportTarget
}

/** Shared "Report Content Sheet" modal, used by listings and business profiles. */
export function ReportContentSheet(props: ReportContentSheetProps) {
  // Remounting on each open resets the form without an effect.
  return <ReportSheetBody key={String(props.open)} {...props} />
}

function ReportSheetBody({ open, onClose, subject, target }: ReportContentSheetProps) {
  const signedIn = useAppSelector((state) => state.auth.user !== null)

  const [reason, setReason] = useState('')
  const [detail, setDetail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  const send = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!reason || submitting) return
    setError(null)
    setSubmitting(true)

    // `details` is always sent, as "" when the box was left blank.
    const payload = { reason: reason.trim(), details: detail.trim() }

    try {
      const res =
        target.kind === 'brand'
          ? await reportBrand(target.id, payload)
          : await reportVideo(target.id, payload)

      // A 200 can still carry status: 'error'.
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

  return (
    <Modal open={open} onClose={onClose} title="Report content" variant="sheet">
      {sent ? (
        <div className="py-4 text-center">
          <span className="text-accent-500 bg-tile mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full">
            <FaCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="text-[14px] font-bold text-slate-900">
            Report submitted. Thank you for helping keep Brags safe.
          </h3>
          <p className="mt-1 text-[12px] text-slate-500">
            Our moderation team reviews every report. We will not share your details with the
            business.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="bg-accent-500 hover:bg-accent-600 mt-4 rounded-full px-6 py-2.5 text-[13px] font-bold text-white transition"
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={send}>
          <p className="bg-tile text-navy-800 flex items-start gap-2 rounded-lg px-3.5 py-2.5 text-[12px] font-medium">
            <FaFlag className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
            Reporting <strong className="font-bold">{subject}</strong>
          </p>

          <fieldset className="mt-4" disabled={submitting}>
            <legend className="text-[13px] font-bold text-slate-900">
              Why are you reporting this?
            </legend>
            <div className="mt-2 space-y-1.5">
              {REASONS.map((option) => (
                <label
                  key={option}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 transition hover:bg-slate-50"
                >
                  <input
                    type="radio"
                    name="report-reason"
                    value={option}
                    checked={reason === option}
                    onChange={(e) => setReason(e.target.value)}
                    required
                    className="accent-accent-500 h-4 w-4 shrink-0 cursor-pointer"
                  />
                  <span className="text-[13px] text-slate-700">{option}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="mt-4 block">
            <span className="text-[13px] font-semibold text-slate-700">
              Anything else we should know? <span className="text-slate-400">(optional)</span>
            </span>
            <textarea
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              rows={3}
              disabled={submitting}
              className="focus:border-accent-500 mt-1.5 w-full resize-none rounded-lg border border-slate-300 p-3 text-[13px] outline-none disabled:bg-slate-50"
            />
          </label>

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
            >
              {error}
            </p>
          )}

          {/* A report is raised against the account that files it, so it needs
              one. A guest is sent to sign in rather than losing what they typed
              to a 401. */}
          {!signedIn && (
            <p className="bg-tile text-navy-800 mt-3 rounded-lg px-3 py-2 text-[12px] font-medium">
              Please{' '}
              <Link to="/signin" className="font-bold underline underline-offset-2">
                sign in
              </Link>{' '}
              to send a report, so we can keep you updated on it.
            </p>
          )}

          <div className="mt-5 flex gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="hover:border-accent-400 flex-1 rounded-full border border-slate-300 py-2.5 text-[13px] font-semibold text-slate-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !signedIn}
              aria-busy={submitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-red-600 py-2.5 text-[13px] font-bold text-white transition hover:bg-red-700 disabled:cursor-default disabled:opacity-60"
            >
              {submitting && <FaSpinner className="h-3 w-3 animate-spin" aria-hidden="true" />}
              {submitting ? 'Sending...' : 'Submit report'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
