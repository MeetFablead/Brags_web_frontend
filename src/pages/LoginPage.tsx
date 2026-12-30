import {
  AuthDivider,
  AuthShell,
  AuthSubmit,
  BUSINESS_CENTRE_LOGIN_URL,
  BusinessSellerLink,
  SocialSignIn,
} from '@/components/auth/AuthShell'
import { FormField } from '@/components/auth/FormField'
import { cn } from '@/lib/cn'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  clearAuthError,
  loginWithPassword,
  requestMagicLink,
  selectAuthError,
  selectAuthStatus,
  verifyMagicLink,
} from '@/store/authSlice'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams, type Location } from 'react-router-dom'
import { FaEnvelope, FaLock, FaWandMagicSparkles } from 'react-icons/fa6'

type Method = 'magic-link' | 'password'

/**
 * Screen 12 — Login. Magic Link is the primary method (brief §05); email and
 * password, Google and Apple are the alternatives.
 */
export function LoginPage() {
  const [method, setMethod] = useState<Method>('magic-link')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const urlToken = searchParams.get('token')
  const from = (location.state as { from?: Location } | null)?.from
  const authStatus = useAppSelector(selectAuthStatus)
  const authError = useAppSelector(selectAuthError)
  const isLoading = authStatus === 'loading'

  useEffect(() => {
    dispatch(clearAuthError())
  }, [dispatch])

  useEffect(() => {
    if (!urlToken) return
    void dispatch(verifyMagicLink({ token: urlToken })).then((result) => {
      if (verifyMagicLink.fulfilled.match(result)) {
        navigate(from ? `${from.pathname}${from.search}${from.hash}` : '/account', {
          replace: true,
        })
      }
    })
  }, [urlToken, dispatch, navigate, from])

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!email.trim() || isLoading) return

    if (method === 'magic-link') {
      const result = await dispatch(requestMagicLink({ email: email.trim() }))
      if (requestMagicLink.fulfilled.match(result)) {
        navigate('/magic-link', { state: { from } })
      }
      return
    }

    const result = await dispatch(
      loginWithPassword({
        email: email.trim(),
        password,
        fcm_token: 'web_fcm_token',
      }),
    )

    if (loginWithPassword.fulfilled.match(result)) {
      navigate(from ? `${from.pathname}${from.search}${from.hash}` : '/account', { replace: true })
    }
  }

  return (
    <AuthShell
      title="Sign In"
      crumbs={[{ label: 'Sign In' }]}
      heading="Welcome back"
      intro="Sign in to reveal Shnoupon codes and sync your Wishlist and Basket."
      footer={
        <>
          <p>
            New to Brags?{' '}
            <Link to="/register" className="text-accent-600 font-bold hover:underline">
              Create a free account
            </Link>
          </p>
          <BusinessSellerLink href={BUSINESS_CENTRE_LOGIN_URL} />
        </>
      }
    >
      <div
        role="tablist"
        aria-label="Sign-in method"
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
            tabIndex={method === tab.id ? 0 : -1}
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

      <form onSubmit={onSubmit} className="mt-4 space-y-4">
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

        {method === 'password' && (
          <div>
            <FormField
              label="Password"
              icon={FaLock}
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={setPassword}
              required
              autoComplete="current-password"
            />
            <Link
              to="/forgot-password"
              className="text-accent-600 mt-1.5 inline-block text-[12px] font-semibold hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        )}

        <div className="pt-1">
          <AuthSubmit disabled={isLoading} loading={isLoading}>
            {method === 'magic-link' ? (
              <>
                <FaWandMagicSparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Email me a sign-in link
              </>
            ) : (
              <>
                <FaLock className="h-3.5 w-3.5" aria-hidden="true" />
                {isLoading ? 'Signing In...' : 'Sign In'}
              </>
            )}
          </AuthSubmit>
        </div>

        {method === 'magic-link' && (
          <p className="text-center text-[11px] text-slate-500">
            The link is single-use and expires after 10 minutes. Prefer a code? We can send a
            6-digit one instead.
          </p>
        )}
      </form>

      <AuthDivider />
      <SocialSignIn />
    </AuthShell>
  )
}
