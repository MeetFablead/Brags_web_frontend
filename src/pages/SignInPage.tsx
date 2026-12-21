import bragsLogo from '@/assets/brags-logo.png'
import { PageHeader } from '@/components/layout/PageHeader'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FaEnvelope, FaWandMagicSparkles } from 'react-icons/fa6'

/**
 * Email-based sign-in. The brief (§05) specifies a single-use magic link valid
 * for 10 minutes, with a numeric OTP as the fallback.
 */
export function SignInPage() {
  const { pathname } = useLocation()
  const registering = pathname === '/register'
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title={registering ? 'Create your free account' : 'Sign in'}
        crumbs={[{ label: registering ? 'Register' : 'Sign in' }]}
      />

      <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6">
        <img src={bragsLogo} alt="Brags" className="mx-auto h-6 w-auto" />
        <p className="text-accent-600 mt-2 text-center text-[11px] font-semibold">
          Find anything. Anywhere.
        </p>

        {sent ? (
          <div className="bg-tile mt-6 rounded-lg px-4 py-5 text-center">
            <span className="text-accent-500 mx-auto mb-2 grid h-10 w-10 place-items-center rounded-full bg-white">
              <FaEnvelope className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-navy-800 text-[14px] font-bold">Check your inbox</h2>
            <p className="mt-1 text-[12px] text-slate-600">
              We sent a secure sign-in link to <strong>{email}</strong>. It expires in 10 minutes.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="text-accent-600 mt-3 text-[12px] font-semibold hover:underline"
            >
              Use a different email
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (email.trim()) setSent(true)
            }}
            className="mt-6"
          >
            <label htmlFor="email" className="text-[13px] font-semibold text-slate-700">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="focus:border-accent-500 mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 text-[14px] outline-none"
            />

            <button
              type="submit"
              className="bg-accent-500 hover:bg-accent-600 mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full text-[14px] font-bold text-white transition"
            >
              <FaWandMagicSparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Email me a sign-in link
            </button>

            <p className="mt-3 text-center text-[11px] text-slate-500">
              Prefer a code? We can send a 6-digit code instead.
            </p>
          </form>
        )}

        <p className="mt-5 border-t border-slate-200 pt-4 text-center text-[12px] text-slate-600">
          {registering ? 'Already have an account? ' : 'New to Brags? '}
          <Link
            to={registering ? '/signin' : '/register'}
            className="text-accent-600 font-semibold hover:underline"
          >
            {registering ? 'Sign in' : 'Create a free account'}
          </Link>
        </p>
      </div>
    </div>
  )
}
