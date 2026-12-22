import { AuthShell, AuthSubmit } from '@/components/auth/AuthShell'
import { FormField } from '@/components/auth/FormField'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  clearAuthError,
  requestPasswordReset,
  selectAuthError,
  selectAuthStatus,
} from '@/store/authSlice'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaClock, FaEnvelope, FaEnvelopeOpenText, FaKey } from 'react-icons/fa6'

/** Screen 16a — Forgot Password: request a reset email. */
export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [sentMessage, setSentMessage] = useState('')

  const dispatch = useAppDispatch()
  const authStatus = useAppSelector(selectAuthStatus)
  const authError = useAppSelector(selectAuthError)
  const isLoading = authStatus === 'loading'

  useEffect(() => {
    dispatch(clearAuthError())
  }, [dispatch])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isLoading) return

    const result = await dispatch(requestPasswordReset({ email: email.trim() }))

    if (requestPasswordReset.fulfilled.match(result)) {
      setSentMessage(result.payload.message)
      setSent(true)
    }
  }

  return (
    <AuthShell
      title="Reset Password"
      crumbs={[{ label: 'Sign In', to: '/signin' }, { label: 'Forgot password' }]}
      heading={sent ? undefined : 'Forgot your password?'}
      intro={
        sent ? undefined : 'Enter your email and we will send you a link to set a new password.'
      }
      footer={
        <>
          Remembered it?{' '}
          <Link to="/signin" className="text-accent-600 font-bold hover:underline">
            Back to Sign In
          </Link>
        </>
      }
    >
      {sent ? (
        <>
          <div className="bg-tile rounded-2xl px-5 py-6 text-center">
            <span className="text-accent-500 mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-[#dceaf7]">
              <FaEnvelopeOpenText className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="text-navy-800 text-lg font-extrabold">Reset link sent!</h3>
            <p className="mt-1 text-[13px] text-slate-500">
              {sentMessage || 'If an account exists, a reset link is on its way to'}
            </p>
            <span className="mx-auto mt-2.5 block w-fit rounded-full border border-slate-200 bg-white px-4 py-1.5 text-[13px] font-bold text-slate-800">
              {email}
            </span>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-[12px] text-slate-500">
              <FaClock className="h-3 w-3" aria-hidden="true" />
              Single-use link · Expires in 30 minutes
            </p>
          </div>

          <Link
            to="/reset-password"
            className="bg-navy-800 hover:bg-navy-900 mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[14px] font-bold text-white transition"
          >
            <FaKey className="h-3.5 w-3.5" aria-hidden="true" />
            Set a new password
          </Link>
        </>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {authError && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
            >
              {authError}
            </p>
          )}

          <FormField
            label="Email address"
            icon={FaEnvelope}
            type="email"
            placeholder="you@example.co.uk"
            value={email}
            onChange={setEmail}
            required
            autoComplete="email"
            inputMode="email"
          />

          <div className="pt-1">
            <AuthSubmit disabled={email.trim().length === 0 || isLoading}>
              <FaKey className="h-3.5 w-3.5" aria-hidden="true" />
              {isLoading ? 'Sending reset link...' : 'Send reset link'}
            </AuthSubmit>
          </div>
        </form>
      )}
    </AuthShell>
  )
}
