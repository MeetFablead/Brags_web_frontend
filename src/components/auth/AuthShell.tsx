import bragsLogo from '@/assets/brags-logo.png'
import { PageHeader, type Crumb } from '@/components/layout/PageHeader'
import { useAppDispatch, useAppSelector } from '@/store'
import { loginWithApple, loginWithGoogle, selectAuthStatus } from '@/store/authSlice'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { FaBriefcase } from 'react-icons/fa6'
import { Link, useNavigate } from 'react-router-dom'

/** The BRAGS wordmark flanked by rules, as the auth screens are drawn. */
export function BragsWordmark() {
  return (
    <div className="flex items-center justify-center gap-3">
      <span className="bg-accent-400/70 h-[3px] max-w-16 flex-1 rounded-full" aria-hidden="true" />
      <img src={bragsLogo} alt="Brags" className="h-5 w-auto shrink-0" />
      <span className="bg-accent-400/70 h-[3px] max-w-16 flex-1 rounded-full" aria-hidden="true" />
    </div>
  )
}

interface AuthShellProps {
  title: string
  crumbs: Crumb[]
  /** Omitted when the screen draws its own heading inside the content. */
  heading?: string
  intro?: string
  /** The mock-ups left-align the Change Password screen and centre the rest. */
  align?: 'center' | 'left'
  children: React.ReactNode
  footer?: React.ReactNode
}

/** Shared card used by every authentication screen. */
export function AuthShell({
  title,
  crumbs,
  heading,
  intro,
  align = 'center',
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader title={title} crumbs={crumbs} />

      <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6">
        <BragsWordmark />

        {heading && (
          <div className={align === 'center' ? 'mt-6 text-center' : 'mt-6'}>
            <h2 className="text-navy-800 text-lg font-extrabold">{heading}</h2>
            {intro && <p className="mt-1 text-[13px] text-slate-500">{intro}</p>}
          </div>
        )}

        <div className="mt-5">{children}</div>

        {footer && <div className="mt-5 text-center text-[13px] text-slate-600">{footer}</div>}
      </div>
    </div>
  )
}

/** The dark primary action used on every authentication screen. */
export function AuthSubmit({
  children,
  disabled,
  loading,
}: {
  children: React.ReactNode
  disabled?: boolean
  loading?: boolean
}) {
  return (
    <button
      type="submit"
      disabled={disabled || loading}
      className="bg-navy-800 hover:bg-navy-900 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[14px] font-bold text-white transition disabled:cursor-not-allowed disabled:bg-slate-300"
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}

/** "Continue with Google / Apple" buttons, shared by Login and Register. */
export function SocialSignIn() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const authStatus = useAppSelector(selectAuthStatus)
  const [localError, setLocalError] = useState('')
  const isLoading = authStatus === 'loading'

  const handleGoogleSignIn = () => {
    setLocalError('')
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined
    const googleAccounts = (
      window as unknown as {
        google?: {
          accounts?: {
            id?: {
              initialize: (cfg: {
                client_id: string
                callback: (res: { credential?: string }) => void
              }) => void
              prompt: () => void
            }
          }
        }
      }
    ).google?.accounts?.id

    if (!clientId || !googleAccounts) {
      setLocalError('Google Sign-In is not configured yet (missing VITE_GOOGLE_CLIENT_ID).')
      return
    }

    googleAccounts.initialize({
      client_id: clientId,
      callback: async ({ credential }) => {
        if (!credential) return
        const result = await dispatch(
          loginWithGoogle({
            id_token: credential,
            platform: 'brags',
            fcm_token: 'web_fcm_token',
          }),
        )
        if (loginWithGoogle.fulfilled.match(result)) {
          navigate('/account', { replace: true })
        }
      },
    })
    googleAccounts.prompt()
  }

  const handleAppleSignIn = async () => {
    setLocalError('')
    const appleAuth = (
      window as unknown as {
        AppleID?: {
          auth?: {
            init: (cfg: {
              clientId: string
              scope: string
              redirectURI: string
              state: string
              usePopup: boolean
            }) => void
            signIn: () => Promise<{
              authorization?: { id_token?: string; code?: string }
              user?: { name?: { firstName?: string; lastName?: string } }
            }>
          }
        }
      }
    ).AppleID?.auth

    if (!appleAuth) {
      setLocalError('Apple Sign-In SDK is not loaded yet. Please try again.')
      return
    }

    try {
      appleAuth.init({
        clientId: 'uk.co.brags.web',
        scope: 'name email',
        redirectURI: 'https://staging.shnoup.com/service/auth/apple',
        state: 'origin:web',
        usePopup: true,
      })

      const response = await appleAuth.signIn()
      const idToken = response?.authorization?.id_token
      const authCode = response?.authorization?.code

      if (!idToken && !authCode) {
        setLocalError('Apple Sign-In did not return a valid token.')
        return
      }

      const firstName = response?.user?.name?.firstName?.trim() || ''
      const lastName = response?.user?.name?.lastName?.trim() || ''
      const fullName = [firstName, lastName].filter(Boolean).join(' ')

      const result = await dispatch(
        loginWithApple({
          ...(idToken ? { id_token: idToken } : {}),
          ...(authCode ? { authorization_code: authCode } : {}),
          ...(fullName ? { full_name: fullName } : {}),
          ...(firstName ? { first_name: firstName } : {}),
          ...(lastName ? { last_name: lastName } : {}),
          platform: 'brags',
        }),
      )
      if (loginWithApple.fulfilled.match(result)) {
        navigate('/account', { replace: true })
      }
    } catch (err) {
      const appleErr = (err as { error?: string } | undefined)?.error
      if (appleErr === 'popup_closed_by_user') return
      setLocalError('Apple Sign-In failed. Please try again.')
    }
  }

  // ⚠ Only `localError` is shown here, never `authError`.
  //
  // `authError` is the shared auth slice's error, set by *any* failed sign-in
  // — including the email/password form above these buttons. Both the Login
  // and Register pages already render it at the top of their form, so
  // including it here printed every server-side failure twice on one screen:
  // once over the form and again over "Continue with Google".
  //
  // `localError` is the opposite: problems only this component can detect
  // (Google not configured, Apple's popup failing), which no page-level banner
  // would ever show. Those belong next to the buttons that caused them.
  return (
    <div className="space-y-2.5">
      {localError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {localError}
        </p>
      )}

      <SocialButton provider="Google" onClick={handleGoogleSignIn} disabled={isLoading}>
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.46a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.96-1.08 7.94-2.92l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.09A12 12 0 0 0 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.29 14.28a7.2 7.2 0 0 1 0-4.56V6.63H1.28a12 12 0 0 0 0 10.74l4.01-3.09Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.28 6.63l4.01 3.09C6.23 6.88 8.88 4.77 12 4.77Z"
            />
          </svg>
        )}
      </SocialButton>

      <SocialButton provider="Apple" onClick={() => void handleAppleSignIn()} disabled={isLoading}>
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-slate-900" aria-hidden="true">
            <path d="M16.37 12.78c.02 2.6 2.28 3.47 2.3 3.48-.02.06-.36 1.24-1.19 2.45-.72 1.05-1.47 2.1-2.65 2.12-1.16.02-1.53-.69-2.86-.69-1.33 0-1.74.67-2.84.71-1.14.04-2-1.13-2.73-2.18-1.49-2.15-2.62-6.07-1.1-8.72a4.24 4.24 0 0 1 3.58-2.17c1.11-.02 2.17.75 2.85.75.68 0 1.96-.93 3.3-.79.56.02 2.14.23 3.15 1.71-.08.05-1.88 1.1-1.86 3.33M14.2 3.9c.6-.73 1.01-1.74.9-2.75-.87.03-1.92.58-2.55 1.3-.56.65-1.05 1.68-.92 2.67.97.08 1.96-.49 2.57-1.22" />
          </svg>
        )}
      </SocialButton>
    </div>
  )
}

function SocialButton({
  provider,
  onClick,
  disabled,
  children,
}: {
  provider: string
  onClick?: () => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="hover:border-accent-400 flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white text-[13px] font-semibold text-slate-800 transition disabled:opacity-60"
    >
      {children}
      Continue with {provider}
    </button>
  )
}

/** The "or continue with" rule between the form and the social buttons. */
export function AuthDivider({ label = 'or continue with' }: { label?: string }) {
  return (
    <div className="my-5 flex items-center gap-3">
      <span className="h-px flex-1 bg-slate-200" />
      <span className="text-[11px] font-medium text-slate-400">{label}</span>
      <span className="h-px flex-1 bg-slate-200" />
    </div>
  )
}

/** The consent line shown beneath the sign-up actions. */
export function AuthLegalNote() {
  return (
    <p className="mt-5 text-center text-[11px] leading-relaxed text-slate-500">
      By creating an account, you agree to the Brags{' '}
      <Link to="/terms" className="text-accent-600 font-semibold hover:underline">
        Terms of Service
      </Link>{' '}
      and{' '}
      <Link to="/privacy" className="text-accent-600 font-semibold hover:underline">
        Privacy Policy
      </Link>
      .
    </p>
  )
}

/**
 * The shared Business Centre, a separate application — so these leave the
 * consumer site rather than routing in-app. The consumer screen decides
 * which door it opens: Sign In sends a business to the Centre's login,
 * Create Account to its registration.
 */
export const BUSINESS_CENTRE_LOGIN_URL = 'https://staging.shnoup.com/brags-business/login'
export const BUSINESS_CENTRE_REGISTER_URL = 'https://staging.shnoup.com/brags-business/register'

/**
 * "Business / Seller", the way out of the consumer sign-in flow — the same
 * option the app offers beneath its sign-in card.
 */
export function BusinessSellerLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="hover:border-accent-400 hover:text-accent-600 mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-[12px] font-semibold text-slate-700 transition"
    >
      <FaBriefcase className="h-3.5 w-3.5" aria-hidden="true" />
      Business / Seller
    </a>
  )
}

/** The email the code or link was sent to, shown as a pill. */
export function EmailPill({ email }: { email: string }) {
  return (
    <span className="mx-auto mt-2 block w-fit rounded-full border border-slate-200 bg-white px-4 py-1.5 text-[13px] font-bold text-slate-800">
      {email}
    </span>
  )
}
