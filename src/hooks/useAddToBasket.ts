import { useAppDispatch, useAppSelector } from '@/store'
import { addBasketLine, addToBasket, selectBasketAddingId } from '@/store/basketSlice'
import type { Listing } from '@/types/catalogue'
import { useCallback } from 'react'

/**
 * Adds a listing to the Basket from anywhere in the app.
 *
 * The Basket is shared with Shnoup and held server-side, so a signed-in user's
 * add goes to the API and the local entry only follows once it is confirmed.
 * Static fixture listings, whose ids are not numeric video ids, stay local.
 *
 * Guests cannot add to the Basket at all (brief §05), so the caller is told to
 * open the sign-in prompt instead — `add` returns false when it did nothing.
 *
 * A listing is held once. Callers check `isInBasket` and offer the Basket
 * rather than another add, so nothing here ever stacks the same item twice.
 */
export function useAddToBasket() {
  const dispatch = useAppDispatch()
  const signedIn = useAppSelector((state) => state.auth.user !== null)
  const addingId = useAppSelector(selectBasketAddingId)

  const add = useCallback(
    (listing: Listing): boolean => {
      if (!signedIn) return false

      const videoId = Number(listing.id)
      if (Number.isInteger(videoId) && videoId > 0) {
        void dispatch(addBasketLine({ listing }))
      } else {
        dispatch(addToBasket({ listing }))
      }
      return true
    },
    [dispatch, signedIn],
  )

  return { add, addingId, signedIn }
}
