import { useAppDispatch, useAppSelector } from '@/store'
import {
  saveToWishlist,
  selectWishlistSavingId,
  toggleWishlist,
  unsaveFromWishlist,
} from '@/store/wishlistSlice'
import type { Listing } from '@/types/catalogue'
import { useCallback } from 'react'

/**
 * Saves or unsaves a listing from anywhere in the app.
 *
 * The Wishlist is shared with Shnoup and held server-side, so a signed-in
 * user's change goes to the API and the local list only follows once it is
 * confirmed. Static fixture listings, whose ids are not numeric video ids,
 * stay local.
 *
 * Guests cannot save at all (brief §05), so the caller is told to open the
 * sign-in prompt instead — `toggle` returns false when it did nothing.
 */
export function useToggleWishlist() {
  const dispatch = useAppDispatch()
  const signedIn = useAppSelector((state) => state.auth.user !== null)
  const savingId = useAppSelector(selectWishlistSavingId)
  const items = useAppSelector((state) => state.wishlist.items)

  const toggle = useCallback(
    (listing: Listing): boolean => {
      if (!signedIn) return false

      const videoId = Number(listing.id)
      if (!Number.isInteger(videoId) || videoId <= 0) {
        dispatch(toggleWishlist(listing))
        return true
      }

      const alreadySaved = items.some((item) => item.id === listing.id)
      if (alreadySaved) void dispatch(unsaveFromWishlist(listing))
      else void dispatch(saveToWishlist(listing))
      return true
    },
    [dispatch, signedIn, items],
  )

  /** Unsaves without toggling, for a Remove button that must not re-save. */
  const remove = useCallback(
    (listing: Listing): boolean => {
      if (!signedIn) return false

      const videoId = Number(listing.id)
      if (Number.isInteger(videoId) && videoId > 0) {
        void dispatch(unsaveFromWishlist(listing))
      } else {
        dispatch(toggleWishlist(listing))
      }
      return true
    },
    [dispatch, signedIn],
  )

  return { toggle, remove, savingId, signedIn }
}
