import { PageHeader } from '@/components/layout/PageHeader'
import { useAppDispatch, useAppSelector } from '@/store'
import { clearAuthError, deleteAccount, selectAuthError, selectAuthStatus } from '@/store/authSlice'
import { Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaTriangleExclamation } from 'react-icons/fa6'

const CONSEQUENCES = [
  'Your Wishlist, Basket and Purchased Items history',
  'Your saved locations and notification preferences',
  'Access to any exclusive Shnoupon codes you have revealed',
  'Your account on both Brags and Shnoup',
]

export function DeleteAccountPage() {
  const [confirmed, setConfirmed] = useState(false)
  const [requested, setRequested] = useState(false)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const authStatus = useAppSelector(selectAuthStatus)
  const authError = useAppSelector(selectAuthError)
  const isDeleting = authStatus === 'loading'

  useEffect(() => {
    dispatch(clearAuthError())
  }, [dispatch])

  const handleDelete = async () => {
    if (!confirmed || isDeleting) return
    const result = await dispatch(deleteAccount())
    if (deleteAccount.fulfilled.match(result)) {
      setRequested(true)
      navigate('/')
    }
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Delete account"
        crumbs={[
          { label: 'Account', to: '/account' },
          { label: 'Account settings', to: '/settings' },
          { label: 'Delete account' },
        ]}
      />

      <div className="mx-auto max-w-2xl">
        {requested ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
            <h2 className="text-navy-800 text-lg font-extrabold">Deletion requested</h2>
            <p className="mt-2 text-[13px] text-slate-600">
              We have emailed you a confirmation link. Your account will be deleted once you
              confirm. You can cancel at any point before then by signing in again.
            </p>
            <Link
              to="/"
              className="bg-accent-500 hover:bg-accent-600 mt-4 inline-block rounded-full px-5 py-2.5 text-[13px] font-bold text-white transition"
            >
              Back to homepage
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-red-200 bg-white">
            <div className="flex items-start gap-3 border-b border-red-200 bg-red-50 px-6 py-4">
              <FaTriangleExclamation
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-[14px] font-bold text-red-900">This cannot be undone</h2>
                <p className="mt-0.5 text-[12px] text-red-800/80">
                  Deleting your account permanently removes your data from Brags.
                </p>
              </div>
            </div>

            <div className="px-6 py-5">
              <h3 className="text-[13px] font-bold text-slate-900">You will lose:</h3>
              <ul className="mt-2 space-y-1.5">
                {CONSEQUENCES.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[13px] text-slate-600">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                    {item}
                  </li>
                ))}
              </ul>

              <label className="mt-5 flex items-start gap-2.5 rounded-lg bg-slate-50 p-3">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="accent-accent-500 mt-0.5 h-4 w-4 shrink-0 cursor-pointer"
                />
                <span className="text-[13px] text-slate-700">
                  I understand my account and data will be permanently deleted.
                </span>
              </label>

              {authError && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
                >
                  {authError}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  disabled={!confirmed || isDeleting}
                  onClick={handleDelete}
                  className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-2.5 text-[13px] font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {isDeleting && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  {isDeleting ? 'Deleting...' : 'Delete my account'}
                </button>
                <Link
                  to="/settings"
                  className="hover:border-accent-400 rounded-full border border-slate-300 bg-white px-6 py-2.5 text-[13px] font-semibold text-slate-700 transition"
                >
                  Cancel
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
