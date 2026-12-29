import { PageHeader } from '@/components/layout/PageHeader'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectAuthUser, updateUser } from '@/store/authSlice'
import { selectSelectedLocation, setSelectedLocation } from '@/store/locationSlice'
import {
  clearProfileError,
  fetchProfile,
  saveProfileAvatar,
  saveProfileJson,
  selectProfile,
  selectProfileError,
  selectProfileSaving,
} from '@/store/profileSlice'
import { Loader2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaCamera, FaCheck, FaShieldHalved } from 'react-icons/fa6'

export function AccountSettingsPage() {
  const dispatch = useAppDispatch()
  const authUser = useAppSelector(selectAuthUser)
  const profile = useAppSelector(selectProfile)
  const saving = useAppSelector(selectProfileSaving)
  const profileError = useAppSelector(selectProfileError)
  const selectedLocation = useAppSelector(selectSelectedLocation)

  /*
   * The shared scope, not a second copy of it: this select and the header
   * picker are the same setting, so changing one changes the other.
   *
   * Only the two broad scopes are offered. "Near Me" and "By Radius" are ways
   * of choosing a place in the picker, not places themselves — stored as the
   * scope they would be sent to the API as a town name and match nothing. A
   * place chosen in the picker is listed here so it stays selectable.
   */
  const locationOptions = useMemo(() => {
    const scopes = ['UK-Wide', 'Worldwide']
    return scopes.includes(selectedLocation) ? scopes : [selectedLocation, ...scopes]
  }, [selectedLocation])

  const [name, setName] = useState<string | null>(null)
  const [email, setEmail] = useState<string | null>(null)
  const [phone, setPhone] = useState<string | null>(null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const displayName = name ?? profile?.full_name ?? authUser?.name ?? ''
  const displayEmail = email ?? profile?.email ?? authUser?.email ?? ''
  const displayPhone = phone ?? profile?.phone ?? ''
  const displayAvatar = avatarPreview ?? profile?.avatar ?? null

  useEffect(() => {
    dispatch(clearProfileError())
    dispatch(fetchProfile())
  }, [dispatch])

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saving) return
    setSaved(false)

    const trimmedName = displayName.trim()
    const trimmedPhone = displayPhone.trim()

    let ok = false
    if (avatarFile) {
      const formData = new FormData()
      formData.append('full_name', trimmedName)
      formData.append('phone', trimmedPhone)
      formData.append('avatar', avatarFile)
      const result = await dispatch(saveProfileAvatar(formData))
      ok = saveProfileAvatar.fulfilled.match(result)
      if (ok) setAvatarFile(null)
    } else {
      const [first_name = '', ...rest] = trimmedName.split(/\s+/)
      const last_name = rest.join(' ')
      const result = await dispatch(
        saveProfileJson({
          full_name: trimmedName,
          first_name,
          last_name,
          phone: trimmedPhone,
          account_type: profile?.account_type ?? 'shopper',
        }),
      )
      ok = saveProfileJson.fulfilled.match(result)
    }

    if (ok) {
      dispatch(updateUser({ name: trimmedName }))
      setSaved(true)
    }
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Account settings"
        subtitle="Your details and how you sign in"
        crumbs={[{ label: 'Account', to: '/account' }, { label: 'Account settings' }]}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2"
        >
          {profileError && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
            >
              {profileError}
            </p>
          )}

          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
              {displayAvatar ? (
                <img
                  src={displayAvatar}
                  alt="Avatar preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="text-navy-800 grid h-full w-full place-items-center text-lg font-extrabold">
                  {(displayName || displayEmail || 'B').charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div>
              <label
                htmlFor="avatar-upload"
                className="hover:border-accent-400 inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-1.5 text-[12px] font-semibold text-slate-700 transition"
              >
                <FaCamera className="h-3 w-3" aria-hidden="true" />
                Change avatar
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="sr-only"
              />
              <p className="mt-1 text-[11px] text-slate-500">JPG, PNG or WebP.</p>
            </div>
          </div>

          <div>
            <label htmlFor="name" className="text-[13px] font-semibold text-slate-700">
              Display name
            </label>
            <input
              id="name"
              value={displayName}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="focus:border-accent-500 mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 text-[14px] outline-none"
            />
          </div>

          <div>
            <label htmlFor="phone" className="text-[13px] font-semibold text-slate-700">
              Phone number
            </label>
            <input
              id="phone"
              type="tel"
              value={displayPhone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+44 7700 900123"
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
              value={displayEmail}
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
              value={selectedLocation}
              onChange={(e) => dispatch(setSelectedLocation(e.target.value))}
              className="focus:border-accent-500 mt-1.5 h-11 w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 text-[14px] outline-none"
            >
              {locationOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[11px] text-slate-500">
              The scope used across Brags. Pick a town or postcode from the location picker in the
              header.
            </p>
          </div>

          <div className="flex items-center gap-3 border-t border-slate-200 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="bg-accent-500 hover:bg-accent-600 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[13px] font-bold text-white transition disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              {saving ? 'Saving...' : 'Save changes'}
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
