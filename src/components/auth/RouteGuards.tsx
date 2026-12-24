import { useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import { Navigate, Outlet, useLocation, type Location } from 'react-router-dom'

interface LocationState {
  from?: Location
}

/**
 * Requires an authenticated user. Redirects guests to `/signin` while
 * preserving the attempted location so they can be returned after login.
 */
export function ProtectedRoute() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const location = useLocation()

  // Allow `/account?access_token=...&status=success` through so AccountPage
  // can consume the magic-link redirect token and sign the user in.
  const params = new URLSearchParams(location.search)
  const hasMagicLinkToken =
    location.pathname === '/account' &&
    Boolean(params.get('access_token')) &&
    params.get('status') === 'success'

  if (!isAuthenticated && !hasMagicLinkToken) {
    return <Navigate to="/signin" replace state={{ from: location }} />
  }

  return <Outlet />
}

/**
 * Wraps guest-only authentication screens (`/signin`, `/register`, etc.) so
 * already-signed-in users are redirected to their intended destination or `/account`.
 */
export function PublicOnlyRoute() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const location = useLocation()
  const state = location.state as LocationState | null

  if (isAuthenticated) {
    const target = state?.from
      ? `${state.from.pathname}${state.from.search}${state.from.hash}`
      : '/account'
    return <Navigate to={target} replace />
  }

  return <Outlet />
}
