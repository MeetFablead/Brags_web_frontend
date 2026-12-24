import { getApiErrorMessage } from '@/api/client'
import {
  addWishlistItem,
  fetchWishlist,
  removeWishlistItem,
  type WishlistApiItem,
  type WishlistItemResult,
} from '@/api/wishlist'
import { videoToListing } from '@/lib/videoListing'
import type { RootState } from '@/store'
import type { Listing } from '@/types/catalogue'
import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

interface WishlistState {
  items: Listing[]
  status: RequestStatus
  error: string | null
  /**
   * The listing id whose save or unsave is in flight, so its heart can show
   * progress. One field covers both: a listing is never doing both at once.
   */
  savingId: string | null
}

const initialState: WishlistState = {
  items: [],
  status: 'idle',
  error: null,
  savingId: null,
}

/**
 * A saved item is a full feed record, so the existing listing mapper is reused.
 * Records without a usable id are skipped rather than rendered blank, in case
 * the server's shape differs from the Basket's.
 */
function toListings(items: WishlistApiItem[]): Listing[] {
  return items.filter((item) => item?.id !== undefined && item.id !== null).map(videoToListing)
}

export const loadWishlist = createAsyncThunk<Listing[], void, { rejectValue: string }>(
  'wishlist/loadWishlist',
  async (_, { rejectWithValue, signal }) => {
    try {
      const res = await fetchWishlist(signal)
      if (res.status === 'error') {
        return rejectWithValue(res.message ?? 'Unable to load your Wishlist.')
      }
      return toListings(res.data ?? [])
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load your Wishlist.'))
    }
  },
)

export interface SaveToWishlistResult {
  listing: Listing
  /** What the server recorded, e.g. `{ type: 'listing', video_id: 1 }`. */
  saved: WishlistItemResult | undefined
}

/**
 * Saves a listing server-side. The local list is only changed once the server
 * confirms, so a heart never fills for a save that failed.
 *
 * Saving is idempotent as far as the UI is concerned: the item is added to the
 * list if it is not already there, so a repeat call cannot duplicate a row.
 */
export const saveToWishlist = createAsyncThunk<
  SaveToWishlistResult,
  Listing,
  { rejectValue: string }
>('wishlist/saveToWishlist', async (listing, { rejectWithValue, signal }) => {
  try {
    const res = await addWishlistItem({ video_id: Number(listing.id) }, signal)
    if (res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to save this item.')
    }
    return { listing, saved: res.data }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to save this item.'))
  }
})

export interface UnsaveFromWishlistResult {
  listing: Listing
  removed: WishlistItemResult | undefined
}

/**
 * Unsaves a listing server-side. As with saving, the local list is only
 * changed once the server confirms, so a heart never empties for a removal
 * that failed.
 */
export const unsaveFromWishlist = createAsyncThunk<
  UnsaveFromWishlistResult,
  Listing,
  { rejectValue: string }
>('wishlist/unsaveFromWishlist', async (listing, { rejectWithValue, signal }) => {
  try {
    const res = await removeWishlistItem({ video_id: Number(listing.id) }, signal)
    if (res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to remove this item.')
    }
    return { listing, removed: res.data }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to remove this item.'))
  }
})

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist(state, action: PayloadAction<Listing>) {
      const index = state.items.findIndex((item) => item.id === action.payload.id)
      if (index >= 0) state.items.splice(index, 1)
      else state.items.push(action.payload)
    },
    removeFromWishlist(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload)
    },
    clearWishlistError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadWishlist.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadWishlist.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        // The Wishlist is shared with Shnoup, so for a signed-in user the
        // server copy is authoritative and replaces what was held locally.
        state.items = action.payload
      })
      .addCase(loadWishlist.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to load your Wishlist.'
        // Saved items are left in place so nothing is lost on a failure.
      })
      .addCase(saveToWishlist.pending, (state, action) => {
        state.savingId = action.meta.arg.id
        state.error = null
      })
      .addCase(saveToWishlist.fulfilled, (state, action) => {
        state.savingId = null
        state.error = null
        const { listing } = action.payload
        if (!state.items.some((item) => item.id === listing.id)) {
          state.items.push(listing)
        }
      })
      .addCase(saveToWishlist.rejected, (state, action) => {
        state.savingId = null
        if (action.meta.aborted) return
        // The heart stays empty, so the UI never claims a save that failed.
        state.error = action.payload ?? 'Unable to save this item.'
      })
      .addCase(unsaveFromWishlist.pending, (state, action) => {
        state.savingId = action.meta.arg.id
        state.error = null
      })
      .addCase(unsaveFromWishlist.fulfilled, (state, action) => {
        state.savingId = null
        state.error = null
        state.items = state.items.filter((item) => item.id !== action.payload.listing.id)
      })
      .addCase(unsaveFromWishlist.rejected, (state, action) => {
        state.savingId = null
        if (action.meta.aborted) return
        // The item stays saved, so nothing disappears on a failed removal.
        state.error = action.payload ?? 'Unable to remove this item.'
      })
  },
})

export const { toggleWishlist, removeFromWishlist, clearWishlistError } = wishlistSlice.actions

export const selectWishlistItems = (state: RootState) => state.wishlist.items
export const selectWishlistStatus = (state: RootState) => state.wishlist.status
export const selectWishlistError = (state: RootState) => state.wishlist.error
export const selectWishlistSavingId = (state: RootState) => state.wishlist.savingId

export default wishlistSlice.reducer
