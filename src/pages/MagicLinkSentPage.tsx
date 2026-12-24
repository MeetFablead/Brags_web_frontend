import { requestOtpApi, resendMagicLinkApi } from '@/api/auth'
import { getApiErrorMessage } from '@/api/client'
import { AuthShell } from '@/components/auth/AuthShell'
import { useAppSelector } from '@/store'
import { selectPendingEmail } from '@/store/authSlice'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { FaClock, FaEnvelopeOpenText, FaGripVertical } from 'react-icons/fa6'

/** Screen 14 — Magic Link Sent. Single-use link, valid for 15 minutes. */
export function MagicLinkSentPage() {
  const email = useAppSelector(selectPendingEmail)
  const navigate = useNavigate()
  const [resending, setResending] = useState(false)
  const [resent, setResent] = useState(false)
  const [sendingOtp, setSendingOtp] = useState(false)
  const [error, setError] = useState('')

  if (!email) return <Navigate to="/signin" replace />

  const handleResendLink = async () => {
    if (resending) return
    setResending(true)
    setError('')
    try {
      await resendMagicLinkApi(email)
      setResent(true)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not resend magic link.'))
    } finally {
      setResending(false)
    }
  }

  const handleSwitchToOtp = async () => {
    if (sendingOtp) return
    setSendingOtp(true)
    setError('')
    try {
      await requestOtpApi({ email, intent: 'auto' })
      navigate('/verify')
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not send 6-digit verification code.'))
    } finally {
      setSendingOtp(false)
    }
  }

  return (
    <AuthShell
      title="Check Your Email"
      crumbs={[{ label: 'Sign in', to: '/signin' }, { label: 'Check your email' }]}
    >
      <div className="bg-tile rounded-2xl px-5 py-6 text-center">
        <span className="text-accent-500 mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-[#dceaf7]">
          <FaEnvelopeOpenText className="h-5 w-5" aria-hidden="true" />
        </span>

        <h3 className="text-navy-800 text-lg font-extrabold">Magic link sent!</h3>
        <p className="mt-1 text-[13px] text-slate-500">We sent a sign-in link to</p>

        <span className="mx-auto mt-2.5 block w-fit rounded-full border border-slate-200 bg-white px-4 py-1.5 text-[13px] font-bold text-slate-800">
          {email}
        </span>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-[12px] text-slate-500">
          <FaClock className="h-3 w-3" aria-hidden="true" />
          Single-use link · Expires in 15 minutes
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={sendingOtp}
        onClick={handleSwitchToOtp}
        className="hover:border-accent-400 mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 text-[14px] font-semibold text-slate-800 transition disabled:opacity-60"
      >
        {sendingOtp ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <FaGripVertical className="h-3.5 w-3.5 rotate-90" aria-hidden="true" />
        )}
        {sendingOtp ? 'Sending 6-digit code...' : 'Use 6-digit code instead'}
      </button>

      <p className="mt-5 text-center text-[13px] text-slate-600">
        {resent ? (
          <span className="font-semibold text-[#2fa84f]">A new link is on its way.</span>
        ) : (
          <>
            Didn&rsquo;t receive it?{' '}
            <button
              type="button"
              disabled={resending}
              onClick={handleResendLink}
              className="text-accent-600 font-bold hover:underline disabled:opacity-60"
            >
              {resending ? 'Resending...' : 'Resend link'}
            </button>
          </>
        )}
      </p>

      <p className="mt-3 text-center text-[12px] text-slate-500">
        Wrong address?{' '}
        <Link to="/signin" className="text-accent-600 font-semibold hover:underline">
          Use a different email
        </Link>
      </p>
    </AuthShell>
  )
}
