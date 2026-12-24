import { resendOtpApi, verifyOtpApi } from '@/api/auth'
import { getApiErrorMessage } from '@/api/client'
import { AuthShell, AuthSubmit, EmailPill } from '@/components/auth/AuthShell'
import { useAppDispatch, useAppSelector } from '@/store'
import { signIn } from '@/store/authSlice'
import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

const LENGTH = 6

/** Screen 15 — 6-Digit OTP Verification, with a resend flow. */
export function OtpVerificationPage() {
  const email = useAppSelector((state) => state.auth.pendingEmail)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(''))
  const [resent, setResent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputsRef = useRef<(HTMLInputElement | null)[]>([])

  if (!email) return <Navigate to="/signin" replace />

  const otpCode = digits.join('')

  const handleVerifyOtp = async (event: React.FormEvent) => {
    event.preventDefault()
    if (otpCode.length !== LENGTH || loading) return

    setLoading(true)
    setError('')
    try {
      const res = await verifyOtpApi({ email, otp: otpCode })
      const token = res.token ?? res.access_token ?? res.data?.token ?? res.data?.access_token ?? ''
      const rawUser = res.user ?? res.data?.user
      dispatch(
        signIn({
          name: rawUser?.full_name ?? rawUser?.name ?? email.split('@')[0],
          email: rawUser?.email ?? email,
          token,
        }),
      )
      navigate('/account', { replace: true })
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid or expired verification code.'))
    } finally {
      setLoading(false)
    }
  }

  const setDigit = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    setDigits((prev) => prev.map((current, i) => (i === index ? digit : current)))
    if (digit && index < LENGTH - 1) inputsRef.current[index + 1]?.focus()
  }

  const onKeyDown = (index: number) => (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus()
    }
    if (event.key === 'ArrowLeft' && index > 0) inputsRef.current[index - 1]?.focus()
    if (event.key === 'ArrowRight' && index < LENGTH - 1) inputsRef.current[index + 1]?.focus()
  }

  const onPaste = (event: React.ClipboardEvent) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH)
    if (!pasted) return
    event.preventDefault()
    setDigits(Array.from({ length: LENGTH }, (_, i) => pasted[i] ?? ''))
    inputsRef.current[Math.min(pasted.length, LENGTH - 1)]?.focus()
  }

  return (
    <AuthShell
      title="Verification Code"
      crumbs={[{ label: 'Sign in', to: '/signin' }, { label: 'Verification code' }]}
      heading="Enter 6-digit code"
      intro="We sent a verification code to"
    >
      <EmailPill email={email} />

      <form onSubmit={handleVerifyOtp} className="mt-6">
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
          >
            {error}
          </p>
        )}
        <div className="flex justify-center gap-2" onPaste={onPaste}>
          {digits.map((digit, index) => (
            <input
              key={`otp-${index}`}
              ref={(element) => {
                inputsRef.current[index] = element
              }}
              value={digit}
              onChange={(e) => setDigit(index, e.target.value)}
              onKeyDown={onKeyDown(index)}
              inputMode="numeric"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              aria-label={`Digit ${index + 1} of ${LENGTH}`}
              className="focus:border-navy-800 h-13 w-11 rounded-xl border border-slate-200 bg-slate-50 text-center text-lg font-extrabold text-slate-900 outline-none focus:bg-white sm:w-12"
            />
          ))}
        </div>

        <div className="mt-6">
          <AuthSubmit disabled={otpCode.length !== LENGTH || loading} loading={loading}>
            {loading ? 'Verifying...' : 'Verify Code'}
          </AuthSubmit>
        </div>
      </form>

      <p className="mt-5 text-center text-[13px] text-slate-600">
        {resent ? (
          <span className="font-semibold text-[#2fa84f]">A new code is on its way.</span>
        ) : (
          <>
            Didn&rsquo;t get the code?{' '}
            <button
              type="button"
              onClick={() => {
                setError('')
                void resendOtpApi(email)
                  .then(() => {
                    setResent(true)
                    setDigits(Array(LENGTH).fill(''))
                    inputsRef.current[0]?.focus()
                  })
                  .catch((err) => {
                    setError(getApiErrorMessage(err, 'Unable to resend OTP.'))
                  })
              }}
              className="text-accent-600 font-bold hover:underline"
            >
              Resend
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
