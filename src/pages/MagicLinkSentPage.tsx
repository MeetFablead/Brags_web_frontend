import { AuthShell } from '@/components/auth/AuthShell'
import { useAppDispatch, useAppSelector } from '@/store'
import { signIn } from '@/store/authSlice'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  FaBolt,
  FaClock,
  FaEnvelopeOpenText,
  FaGripVertical,
} from 'react-icons/fa6'

/** Screen 14 — Magic Link Sent. Single-use link, valid for 10 minutes. */
export function MagicLinkSentPage() {
  const email = useAppSelector((state) => state.auth.pendingEmail)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [resent, setResent] = useState(false)

  if (!email) return <Navigate to="/signin" replace />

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
          Single-use link · Expires in 10 minutes
        </p>
      </div>

      <button
        type="button"
        onClick={() => {
          dispatch(signIn({ name: email.split('@')[0], email }))
          navigate('/account')
        }}
        className="bg-navy-800 hover:bg-navy-900 mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[14px] font-bold text-white transition"
      >
        <FaBolt className="h-3.5 w-3.5" aria-hidden="true" />
        Simulate Opening Magic Link
      </button>

      <Link
        to="/verify"
        className="hover:border-accent-400 mt-2.5 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 text-[14px] font-semibold text-slate-800 transition"
      >
        <FaGripVertical className="h-3.5 w-3.5 rotate-90" aria-hidden="true" />
        Use 6-digit code instead
      </Link>

      <p className="mt-5 text-center text-[13px] text-slate-600">
        {resent ? (
          <span className="font-semibold text-[#2fa84f]">A new link is on its way.</span>
        ) : (
          <>
            Didn&rsquo;t receive it?{' '}
            <button
              type="button"
              onClick={() => setResent(true)}
              className="text-accent-600 font-bold hover:underline"
            >
              Resend link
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
