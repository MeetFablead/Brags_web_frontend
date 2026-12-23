import {
  AuthDivider,
  AuthLegalNote,
  AuthShell,
  AuthSubmit,
  SocialSignIn,
} from '@/components/auth/AuthShell'
import { FormField } from '@/components/auth/FormField'
import { passwordIsValid } from '@/lib/password'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  clearAuthError,
  registerAccount,
  selectAuthError,
  selectAuthStatus,
} from '@/store/authSlice'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaCircleCheck, FaEnvelope, FaLock, FaPhone, FaUser } from 'react-icons/fa6'

/**
 * Screen 13 — Register. One free consumer account, shared across Brags and
 * Shnoup. Guests can keep browsing without one.
 */
export function RegisterPage() {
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
    name.trim().length > 0 &&
    email.trim().length > 0 &&
    passwordIsValid(password) &&
    password === confirm

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!ready || isLoading) return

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
          Already have an account?{' '}
          <Link to="/signin" className="text-accent-600 font-bold hover:underline">
            Sign In
          </Link>
        </>
      }
    >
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
          label="Full name"
          icon={FaUser}
          placeholder="Alex Morgan"
          value={name}
          onChange={setName}
          required
          autoComplete="name"
        />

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
          placeholder="Minimum 8 characters"
          value={password}
          onChange={setPassword}
          required
          minLength={8}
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

        <div className="pt-1">
          <AuthSubmit disabled={!ready || isLoading} loading={isLoading}>
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </AuthSubmit>
        </div>
      </form>

      <AuthDivider />
      <SocialSignIn />
      <AuthLegalNote />
    </AuthShell>
  )
}
