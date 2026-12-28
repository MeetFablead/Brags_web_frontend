import { useAppDispatch, useAppSelector } from '@/store'
import {
  removeFromWishlist,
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
      const alreadySaved = items.some((item) => item.id === listing.id)

      // Guests cannot save, but they can un-save: the slice is persisted, so a
      // filled heart on a guest's screen is a real row in `localStorage` and
      // the heart has to be able to empty it. Only the *add* needs an account.
      if (!signedIn) {
        if (!alreadySaved) return false
        dispatch(removeFromWishlist(listing.id))
        return true
      }

      const videoId = Number(listing.id)
      if (!Number.isInteger(videoId) || videoId <= 0) {
        dispatch(toggleWishlist(listing))
        return true
      }

      if (alreadySaved) void dispatch(unsaveFromWishlist(listing))
      else void dispatch(saveToWishlist(listing))
      return true
    },
    [dispatch, signedIn, items],
  )

  /**
   * Unsaves without toggling, for a Remove button that must not re-save.
   *
   * ⚠ Unlike {@link toggle}, this never refuses a guest. Guests cannot *add*
   * to the Wishlist, but the slice is persisted, so a guest can still be
   * looking at rows saved in an earlier session or by an earlier build of the
   * app. Returning false here left those rows permanently undeletable: the
   * button called this, got `false`, and nothing happened. A guest has no
   * server-side list, so removing the local copy is the whole operation.
   */
  const remove = useCallback(
    (listing: Listing): boolean => {
      const videoId = Number(listing.id)
      if (signedIn && Number.isInteger(videoId) && videoId > 0) {
        void dispatch(unsaveFromWishlist(listing))
      } else {
        // `removeFromWishlist`, not `toggleWishlist`: a toggle would *add* the
        // listing back if it were not in the list, which is the opposite of
        // what a Remove button must do.
        dispatch(removeFromWishlist(listing.id))
      }
      return true
    },
    [dispatch, signedIn],
  )

  return { toggle, remove, savingId, signedIn }
}
