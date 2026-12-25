import { useAppDispatch, useAppSelector } from '@/store'
import { updateUser } from '@/store/authSlice'
import { loadBasket, mergeGuestBasket } from '@/store/basketSlice'
import { fetchProfile } from '@/store/profileSlice'
import {
  loadNotificationPreferences,
  resetNotificationPreferences,
} from '@/store/notificationPreferencesSlice'
import { loadNotifications, resetNotifications } from '@/store/notificationsSlice'
import { loadPurchasedItems } from '@/store/purchasedSlice'
import { loadWishlist } from '@/store/wishlistSlice'
import { useEffect, useRef } from 'react'

/**
 * Pulls the account's shared Basket, Wishlist, purchase history and notifications
 * in at sign-in, and clears the notification feed at sign-out.
 *
 * Mounted once in the site layout rather than on a page, because sign-in can
 * happen from the sign-in page, the OTP screen, a magic link or the guest
 * prompt on any listing — all of them must sync. The Wishlist is loaded here
 * too, not just on its own page, because saved state drives the heart on every
 * card and listing.
 *
 * A guest Basket held in this browser is merged; with nothing to merge the
 * account's Basket is simply fetched.
 */
export function useAccountSync() {
  const dispatch = useAppDispatch()
  const signedIn = useAppSelector((state) => state.auth.user !== null)
  const guestLineCount = useAppSelector(
    (state) =>
      state.basket.items.filter((entry) => {
        const videoId = Number(entry.listing.id)
        return Number.isInteger(videoId) && videoId > 0
      }).length,
  )

  // Seeded with the current value so a reload of an already-signed-in session
  // is not mistaken for a fresh sign-in, which would re-merge the Basket.
  const wasSignedIn = useRef(signedIn)

  useEffect(() => {
    // The effect also reruns when the guest line count changes; only the
    // transition into a signed-in session does any work.
    const justSignedIn = signedIn && !wasSignedIn.current
    const justSignedOut = !signedIn && wasSignedIn.current
    wasSignedIn.current = signedIn

    // The feed is not persisted, but it survives in memory across a sign-out,
    // which would leak one account's unread badge into the next session.
    if (justSignedOut) {
      dispatch(resetNotifications())
      dispatch(resetNotificationPreferences())
    }
    if (!justSignedIn) return

    if (guestLineCount > 0) void dispatch(mergeGuestBasket())
    else void dispatch(loadBasket())

    // There is no wishlist merge endpoint, so a guest's saved items stay local
    // until the backend offers one.
    void dispatch(loadWishlist())

    // Purchase history replaces whatever the guest marked locally, so the
    // account's own record is what the Purchases page and "Buy again" show.
    void dispatch(loadPurchasedItems())

    // Drives the unread badge in the header, so it is loaded site-wide rather
    // than only when the Notifications page is opened.
    void dispatch(loadNotifications())

    // Settings follow the account, so they are refreshed with everything else
    // rather than only when the Notifications page happens to be opened.
    void dispatch(loadNotificationPreferences())

    // Not every sign-in response carries the account's name and email back —
    // Google's does not — so the profile fills in what the session is missing.
    void dispatch(fetchProfile())
      .unwrap()
      .then((profile) => {
        const name = profile.full_name ?? profile.display_name
        const patch = {
          ...(profile.email ? { email: profile.email } : {}),
          ...(name ? { name } : {}),
        }
        if (Object.keys(patch).length > 0) dispatch(updateUser(patch))
      })
      .catch(() => {
        // The session stands on what sign-in returned; nothing to recover.
      })
  }, [dispatch, signedIn, guestLineCount])
}
