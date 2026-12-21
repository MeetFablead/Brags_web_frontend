import {
  AuthDivider,
  AuthLegalNote,
  AuthShell,
  AuthSubmit,
  SocialSignIn,
} from '@/components/auth/AuthShell'
import { FormField } from '@/components/auth/FormField'
import { passwordIsValid } from '@/lib/password'
import { useAppDispatch } from '@/store'
import { startVerification } from '@/store/authSlice'
import { useState } from 'react'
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

  const mismatch = confirm.length > 0 && confirm !== password
  const ready =
    name.trim().length > 0 &&
    email.trim().length > 0 &&
    passwordIsValid(password) &&
    password === confirm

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
      <form
        onSubmit={(event) => {
          event.preventDefault()
          dispatch(startVerification(email.trim()))
          navigate('/verify')
        }}
        className="space-y-4"
      >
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
          <AuthSubmit disabled={!ready}>Create Account</AuthSubmit>
        </div>
      </form>

      <AuthDivider />
      <SocialSignIn />
      <AuthLegalNote />
    </AuthShell>
  )
}
