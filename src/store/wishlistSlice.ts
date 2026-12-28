import { fetchVideoById, type VideoItem } from '@/api/catalogue'
import { getApiErrorMessage } from '@/api/client'
import {
  addWishlistItem,
  fetchWishlist,
  removeWishlistItem,
  wishlistRowToVideoItem,
  type WishlistApiItem,
  type WishlistItemResult,
} from '@/api/wishlist'
import { videoToListing } from '@/lib/videoListing'
import type { RootState } from '@/store'
import type { Listing } from '@/types/catalogue'
import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import axios from 'axios'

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
 * A saved item is *not* reliably a full feed record — see `WishlistApiItem` —
 * so each row is flattened to the feed shape first. Rows with no id at all are
 * dropped rather than rendered blank, since nothing could address them.
 */
function toVideoItems(rows: WishlistApiItem[]): VideoItem[] {
  return rows
    .map((row) => (row ? wishlistRowToVideoItem(row) : undefined))
    .filter((item): item is VideoItem => item !== undefined)
}

/** How many lean rows to re-fetch in one pass, so a long list cannot stampede. */
const HYDRATE_LIMIT = 24

/**
 * Whether an already-mapped saved row is unusable on screen.
 *
 * Matches what the user actually sees: `'Untitled listing'` is the mapper's
 * own fallback for a record with no `title` and no `caption`, and
 * `imageIsPlaceholder` is already true for a missing or undecodable still.
 * Only rows with a numeric listing id can be repaired — a fixture id addresses
 * nothing on the server.
 */
function isBrokenListing(listing: Listing): boolean {
  const videoId = Number(listing.id)
  if (!Number.isInteger(videoId) || videoId <= 0) return false
  return !listing.title.trim() || listing.title === 'Untitled listing' || !listing.businessName
}

/**
 * Whether a row carries enough to render a recognisable card.
 *
 * A saved item with no name and no picture is the symptom this guards against:
 * it renders as "Untitled listing" over an empty tile. Both are checked
 * because the endpoint can send one without the other.
 */
function needsHydration(item: VideoItem): boolean {
  const hasName = Boolean(item.title?.trim() || item.caption?.trim())
  const hasImage = Boolean(item.thumbnail_url?.trim() || item.images?.length)
  return !hasName || !hasImage
}

/**
 * Fills in rows the wishlist returned without display fields by re-reading the
 * listing itself.
 *
 * One request per lean row, and only for lean rows: when the endpoint returns
 * complete records this costs nothing. Failures are swallowed on purpose — a
 * listing that has since been deleted should still show as a saved row the
 * consumer can remove, not break the whole page.
 */
async function hydrate(items: VideoItem[], signal?: AbortSignal): Promise<VideoItem[]> {
  const lean = items.filter(needsHydration).slice(0, HYDRATE_LIMIT)
  if (lean.length === 0) return items

  const results = await Promise.allSettled(
    lean.map(async (item) => {
      const res = await fetchVideoById(item.id, signal)
      return res.status === 'error' ? undefined : res.data
    }),
  )

  const byId = new Map<number, VideoItem>()
  results.forEach((result) => {
    if (result.status !== 'fulfilled' || !result.value?.id) return
    byId.set(Number(result.value.id), result.value)
  })

  // The fetched record wins, but the row's own fields stay underneath so any
  // wishlist-only field the detail endpoint does not return is preserved.
  return items.map((item) => {
    const full = byId.get(item.id)
    return full ? { ...item, ...full, id: item.id } : item
  })
}

export const loadWishlist = createAsyncThunk<Listing[], void, { rejectValue: string }>(
  'wishlist/loadWishlist',
  async (_, { rejectWithValue, signal }) => {
    try {
      const res = await fetchWishlist(signal)
      if (res.status === 'error') {
        return rejectWithValue(res.message ?? 'Unable to load your Wishlist.')
      }
      const items = await hydrate(toVideoItems(res.data ?? []), signal)
      return items.map(videoToListing)
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load your Wishlist.'))
    }
  },
)

/**
 * Re-reads saved rows that are missing their display fields.
 *
 * ⚠ This exists because the Wishlist slice is in the redux-persist whitelist.
 * A row saved by an earlier session — or by an earlier build, before the feed
 * mappers were hardened — is rehydrated from `localStorage` on every visit and
 * is never touched by {@link loadWishlist}, which only runs for a signed-in
 * user. So a guest could stare at "Untitled listing" over a blank tile for
 * ever, with no request in flight to explain it. Repair reads the real listing
 * by id and replaces the stored copy.
 *
 * A row whose listing no longer exists is dropped: it cannot be opened, and
 * keeping it would mean repairing it again on every single visit.
 */
export const repairWishlistItems = createAsyncThunk<Listing[] | null, void, { state: RootState }>(
  'wishlist/repairWishlistItems',
  async (_, { getState, signal }) => {
    const items = getState().wishlist.items
    const broken = items.filter(isBrokenListing).slice(0, HYDRATE_LIMIT)
    if (broken.length === 0) return null

    const repaired = new Map<string, Listing | null>()
    await Promise.all(
      broken.map(async (listing) => {
        try {
          const res = await fetchVideoById(Number(listing.id), signal)
          if (res.status === 'error' || !res.data?.id) {
            // The server answered and has no such listing: drop the row.
            repaired.set(listing.id, null)
            return
          }
          repaired.set(listing.id, videoToListing(res.data))
        } catch {
          // A network failure is not proof the listing is gone, so the row is
          // left exactly as it is and retried on the next visit.
        }
      }),
    )

    if (repaired.size === 0) return null

    return items
      .map((listing) => (repaired.has(listing.id) ? repaired.get(listing.id)! : listing))
      .filter((listing): listing is Listing => listing !== null)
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
    // A 404 means the server has no such saved item, so the request did what
    // the consumer asked even though it failed: report success, or the row
    // stays on screen and can never be removed.
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return { listing, removed: undefined }
    }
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
      .addCase(repairWishlistItems.fulfilled, (state, action) => {
        // `null` means there was nothing to repair, which must not clear the
        // list. Only a real replacement array is written back.
        if (action.payload) state.items = action.payload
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
