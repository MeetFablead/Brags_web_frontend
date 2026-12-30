import { getCustomerProfile } from '@/api/profile'
import swipeHandIcon from '@/assets/bottombarlogo.png'
import { PageHeader } from '@/components/layout/PageHeader'
import { ExploreShnoupSheet } from '@/components/modals/ExploreShnoupSheet'
import { useAppDispatch, useAppSelector } from '@/store'
import { logoutAccount, selectAuthStatus, signIn } from '@/store/authSlice'
import { selectVisibleWishlistCount } from '@/store/wishlistSlice'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  FaArrowRightFromBracket,
  FaBasketShopping,
  FaBell,
  FaBriefcase,
  FaClockRotateLeft,
  FaHeart,
  FaKey,
  FaRightToBracket,
  FaScaleBalanced,
  FaTrash,
  FaUserGear,
} from 'react-icons/fa6'
import { Loader2 } from 'lucide-react'

/** Screen 17 — Account & Settings. */
export function AccountPage() {
  const user = useAppSelector((state) => state.auth.user)
  // Matches the Wishlist page, which hides items that are in the Basket.
  const wishlistCount = useAppSelector(selectVisibleWishlistCount)
  const savedBusinessCount = useAppSelector((state) => state.savedBusinesses.items.length)
  const basketCount = useAppSelector((state) => state.basket.items.length)
  const purchasedCount = useAppSelector((state) => state.purchased.items.length)

  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const authStatus = useAppSelector(selectAuthStatus)
  const isSigningOut = authStatus === 'loading'
  const [shnoupOpen, setShnoupOpen] = useState(false)

  useEffect(() => {
    const accessToken = searchParams.get('access_token')
    const email = searchParams.get('email') ?? ''
    const status = searchParams.get('status')
    if (!accessToken || status !== 'success') return

    dispatch(
      signIn({
        name: email ? email.split('@')[0] : 'Customer',
        email,
        token: accessToken,
      }),
    )

    getCustomerProfile()
      .then((res) => {
        const p = res.data ?? res.user
        if (p) {
          dispatch(
            signIn({
              name:
                p.display_name || p.full_name || p.first_name || email.split('@')[0] || 'Customer',
              email: p.email || email,
              token: accessToken,
            }),
          )
        }
      })
      .catch(() => {
        // Token from redirect is still valid even if profile refresh fails.
      })
      .finally(() => {
        navigate('/account', { replace: true })
      })
  }, [searchParams, dispatch, navigate])

  const tiles = [
    {
      to: '/wishlist',
      icon: FaHeart,
      title: 'Wishlist',
      meta: `${wishlistCount} items · ${savedBusinessCount} businesses`,
    },
    { to: '/basket', icon: FaBasketShopping, title: 'Basket', meta: `${basketCount} items` },
    {
      to: '/purchased',
      icon: FaClockRotateLeft,
      title: 'My Purchases',
      meta: `${purchasedCount} recorded`,
    },
    { to: '/notifications', icon: FaBell, title: 'Notifications', meta: 'Manage preferences' },
    { to: '/settings', icon: FaUserGear, title: 'Account settings', meta: 'Your details' },
    { to: '/change-password', icon: FaKey, title: 'Change password', meta: 'Update your sign-in' },
    { to: '/privacy', icon: FaScaleBalanced, title: 'Legal & privacy', meta: 'Policies and terms' },
    { to: '/delete-account', icon: FaTrash, title: 'Delete account', meta: 'Remove your data' },
  ]

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader title="Your account" crumbs={[{ label: 'Account' }]} />

      <section className="bg-navy-800 mb-6 flex flex-col gap-4 rounded-xl px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-extrabold">
            {user ? `Signed in as ${user.email}` : 'You are browsing as a guest'}
          </h2>
          <p className="mt-1 text-[12px] text-white/75">
            {user
              ? 'Your Wishlist, Basket and Purchased Items stay in sync across the website and apps.'
              : 'Sign in to reveal Shnoupon codes and keep your Wishlist and Basket across devices.'}
          </p>
        </div>

        {user ? (
          <button
            type="button"
            disabled={isSigningOut}
            onClick={() => dispatch(logoutAccount())}
            className="text-navy-900 flex w-fit shrink-0 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13px] font-bold transition hover:bg-slate-100 disabled:opacity-60"
          >
            {isSigningOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <FaArrowRightFromBracket className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isSigningOut ? 'Logging out...' : 'Log Out'}
          </button>
        ) : (
          <Link
            to="/signin"
            className="text-navy-900 flex w-fit shrink-0 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13px] font-bold transition hover:bg-slate-100"
          >
            <FaRightToBracket className="h-3.5 w-3.5" aria-hidden="true" />
            Sign in
          </Link>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map(({ to, icon: Icon, title, meta }) => (
          <Link
            key={title}
            to={to}
            className="hover:border-accent-400 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 transition hover:shadow-md"
          >
            <span className="bg-tile text-accent-500 grid h-11 w-11 shrink-0 place-items-center rounded-lg">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-[14px] font-bold text-slate-900">{title}</h3>
              <p className="mt-0.5 text-[12px] text-slate-500">{meta}</p>
            </div>
          </Link>
        ))}

        {/* Explore Shnoup opens the shared sheet rather than a page */}
        <button
          type="button"
          onClick={() => setShnoupOpen(true)}
          className="hover:border-accent-400 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:shadow-md"
        >
          <span className="bg-tile text-accent-500 grid h-11 w-11 shrink-0 place-items-center rounded-lg">
            <img src={swipeHandIcon} alt="" className="h-6 w-6 object-contain" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-[14px] font-bold text-slate-900">Explore Shnoup</h3>
            <p className="mt-0.5 text-[12px] text-slate-500">Offers from the same businesses</p>
          </div>
        </button>

        <a
          href="https://staging.shnoup.com/brags-business/login"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:border-accent-400 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 transition hover:shadow-md"
        >
          <span className="bg-tile text-accent-500 grid h-11 w-11 shrink-0 place-items-center rounded-lg">
            <FaBriefcase className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-[14px] font-bold text-slate-900">Business Centre</h3>
            <p className="mt-0.5 text-[12px] text-slate-500">List and manage your business</p>
          </div>
        </a>
      </div>

      <ExploreShnoupSheet open={shnoupOpen} onClose={() => setShnoupOpen(false)} />
    </div>
  )
}
