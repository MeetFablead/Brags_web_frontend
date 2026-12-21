import { PageHeader } from '@/components/layout/PageHeader'
import { searchLocations } from '@/data/homeContent'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaCheck, FaShieldHalved } from 'react-icons/fa6'

export function AccountSettingsPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [location, setLocation] = useState('United Kingdom')
  const [saved, setSaved] = useState(false)

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Account settings"
        subtitle="Your details and how you sign in"
        crumbs={[{ label: 'Account', to: '/account' }, { label: 'Account settings' }]}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSaved(true)
          }}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2"
        >
          <div>
            <label htmlFor="name" className="text-[13px] font-semibold text-slate-700">
              Display name
            </label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="focus:border-accent-500 mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 text-[14px] outline-none"
            />
          </div>

          <div>
            <label htmlFor="email" className="text-[13px] font-semibold text-slate-700">
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="focus:border-accent-500 mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 text-[14px] outline-none"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Sign-in links are sent here. Changing it requires confirming the new address.
            </p>
          </div>

          <div>
            <label htmlFor="location" className="text-[13px] font-semibold text-slate-700">
              Default location
            </label>
            <select
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="focus:border-accent-500 mt-1.5 h-11 w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 text-[14px] outline-none"
            >
              {searchLocations.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 border-t border-slate-200 pt-4">
            <button
              type="submit"
              className="bg-accent-500 hover:bg-accent-600 rounded-full px-6 py-2.5 text-[13px] font-bold text-white transition"
            >
              Save changes
            </button>

            {saved && (
              <span className="flex items-center gap-1.5 text-[12px] font-semibold text-[#2fa84f]">
                <FaCheck className="h-3 w-3" aria-hidden="true" />
                Saved
              </span>
            )}
          </div>
        </form>

        <aside className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <span className="bg-tile text-accent-500 mb-3 grid h-10 w-10 place-items-center rounded-lg">
              <FaShieldHalved className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-[14px] font-bold text-slate-900">Signing in</h2>
            <p className="mt-1 text-[12px] text-slate-600">
              Brags uses a secure single-use email link that expires after 10 minutes. There is no
              password to remember. A 6-digit code is available if you prefer.
            </p>
            <Link
              to="/change-password"
              className="bg-accent-500 hover:bg-accent-600 mt-3 block w-full rounded-full px-4 py-2 text-center text-[12px] font-bold text-white transition"
            >
              Change password
            </Link>
            <button
              type="button"
              className="hover:border-accent-400 mt-2 w-full rounded-full border border-slate-300 px-4 py-2 text-[12px] font-semibold text-slate-700 transition"
            >
              Sign out of all devices
            </button>
          </div>

          <div className="rounded-xl border border-red-200 bg-red-50 p-5">
            <h2 className="text-[14px] font-bold text-red-900">Delete account</h2>
            <p className="mt-1 text-[12px] text-red-800/80">
              Permanently remove your account and saved data.
            </p>
            <Link
              to="/delete-account"
              className="mt-3 inline-block rounded-full border border-red-300 bg-white px-4 py-2 text-[12px] font-semibold text-red-600 transition hover:bg-red-100"
            >
              Continue
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
