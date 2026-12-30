import {
  AuthDivider,
  AuthLegalNote,
  AuthShell,
  AuthSubmit,
  BUSINESS_CENTRE_REGISTER_URL,
  BusinessSellerLink,
  SocialSignIn,
} from '@/components/auth/AuthShell'
import { FormField } from '@/components/auth/FormField'
import { cn } from '@/lib/cn'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  clearAuthError,
  registerAccount,
  requestMagicLink,
  selectAuthError,
  selectAuthStatus,
} from '@/store/authSlice'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FaCircleCheck,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaUser,
  FaWandMagicSparkles,
} from 'react-icons/fa6'

type RegisterMethod = 'magic-link' | 'password'

/**
 * Screen 13 — Register. One free consumer account, shared across Brags and
 * Shnoup. Guests can keep browsing without one.
 */
export function RegisterPage() {
  const [method, setMethod] = useState<RegisterMethod>('magic-link')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')

  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const authStatus = useAppSelector(selectAuthStatus)
  const authError = useAppSelector(selectAuthError)
  const isLoading = authStatus === 'loading'

  useEffect(() => {
    dispatch(clearAuthError())
  }, [dispatch])

  const mismatch = confirm.length > 0 && confirm !== password
  const ready =
    method === 'magic-link'
      ? email.trim().length > 0
      : name.trim().length > 0 &&
        email.trim().length > 0 &&
        password.length > 0 &&
        password === confirm

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!ready || isLoading) return

    if (method === 'magic-link') {
      const result = await dispatch(
        requestMagicLink({
          email: email.trim(),
          account_type: 'shopper',
        }),
      )
      if (requestMagicLink.fulfilled.match(result)) {
        navigate('/magic-link')
      }
      return
    }

    const result = await dispatch(
      registerAccount({
        full_name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        account_type: 'shopper',
        fcm_token: 'web_fcm_token',
        referral_code: '',
      }),
    )

    if (registerAccount.fulfilled.match(result)) {
      navigate(result.payload.token ? '/account' : '/verify')
    }
  }

  return (
    <AuthShell
      title="Create Account"
      crumbs={[{ label: 'Create Account' }]}
      heading="Create your free account"
      intro="One account covers both Brags and Shnoup."
      footer={
        <>
          <p>
            Already have an account?{' '}
            <Link to="/signin" className="text-accent-600 font-bold hover:underline">
              Sign In
            </Link>
          </p>
          <BusinessSellerLink href={BUSINESS_CENTRE_REGISTER_URL} />
        </>
      }
    >
      <div
        role="tablist"
        aria-label="Registration method"
        className="bg-tile grid grid-cols-2 rounded-full p-1"
      >
        {(
          [
            { id: 'magic-link', label: 'Magic Link' },
            { id: 'password', label: 'Password' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={method === tab.id}
            onClick={() => setMethod(tab.id)}
            className={cn(
              'rounded-full py-2 text-[12px] font-bold transition',
              method === tab.id ? 'text-navy-800 bg-white shadow-sm' : 'text-slate-500',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {authError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
          >
            {authError}
          </p>
        )}
        {method === 'password' && (
          <FormField
            label="Full name"
            icon={FaUser}
            placeholder="Alex Morgan"
            value={name}
            onChange={setName}
            required
            autoComplete="name"
          />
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

        {method === 'password' && (
          <>
            <FormField
              label="Phone number"
              icon={FaPhone}
              type="tel"
              placeholder="+44 7700 900123"
              value={phone}
              onChange={setPhone}
              autoComplete="tel"
              inputMode="tel"
            />

            <FormField
              label="Create password"
              icon={FaLock}
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={setPassword}
              required
              autoComplete="new-password"
            />

            <FormField
              label="Confirm password"
              icon={FaCircleCheck}
              type="password"
              placeholder="Re-enter your password"
              value={confirm}
              onChange={setConfirm}
              required
              autoComplete="new-password"
              invalid={mismatch}
              hint={mismatch ? 'Passwords do not match.' : undefined}
            />
          </>
        )}

        <div className="pt-1">
          <AuthSubmit disabled={!ready || isLoading} loading={isLoading}>
            {method === 'magic-link' ? (
              <>
                <FaWandMagicSparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Email me a verification link
              </>
            ) : isLoading ? (
              'Creating Account...'
            ) : (
              'Create Account'
            )}
          </AuthSubmit>
        </div>
      </form>

      <AuthDivider />
      <SocialSignIn />
      <AuthLegalNote />
    </AuthShell>
  )
}
