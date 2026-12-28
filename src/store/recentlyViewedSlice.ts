import { getApiErrorMessage } from '@/api/client'
import {
  fetchRecentlyViewed,
  recordRecentlyViewed,
  type RecentlyViewedItem,
} from '@/api/recentlyViewed'
import { getDeviceId } from '@/lib/deviceId'
import { hasSeller, videoToListing } from '@/lib/videoListing'
import type { RootState } from '@/store'
import type { Listing } from '@/types/catalogue'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

interface RecentlyViewedState {
  items: Listing[]
  /** True when the list belongs to this browser rather than an account. */
  isGuest: boolean
  status: RequestStatus
  error: string | null
}

const initialState: RecentlyViewedState = {
  items: [],
  isGuest: true,
  status: 'idle',
  error: null,
}

export interface RecentlyViewedPayload {
  items: Listing[]
  isGuest: boolean
}

/**
 * Records without a usable id are skipped rather than rendered blank, and so
 * are external web cards: with no seller behind them they do not belong in the
 * product rows, which is where this list is shown.
 */
function toListings(items: RecentlyViewedItem[]): Listing[] {
  const seen = new Set<number>()
  const unique: RecentlyViewedItem[] = []
  for (const item of items) {
    if (item?.id === undefined || item.id === null) continue
    if (seen.has(item.id)) continue
    seen.add(item.id)
    if (hasSeller(item)) unique.push(item)
  }
  return unique.map(videoToListing)
}

export const loadRecentlyViewed = createAsyncThunk<
  RecentlyViewedPayload,
  void,
  { rejectValue: string }
>('recentlyViewed/load', async (_, { rejectWithValue, signal }) => {
  try {
    const res = await fetchRecentlyViewed(getDeviceId(), signal)
    if (res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to load recently viewed listings.')
    }
    return { items: toListings(res.data ?? []), isGuest: res.is_guest ?? true }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load recently viewed listings.'))
  }
})

/**
 * Records a view. This is passive tracking that happens as a side effect of
 * opening a listing, so a failure is swallowed rather than surfaced — it must
 * never put an error banner on a page the user came to read.
 */
export const recordListingView = createAsyncThunk<void, number, { rejectValue: string }>(
  'recentlyViewed/record',
  async (videoId, { rejectWithValue, signal }) => {
    try {
      await recordRecentlyViewed({ video_id: videoId, device_id: getDeviceId() }, signal)
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to record this view.'))
    }
  },
)

const recentlyViewedSlice = createSlice({
  name: 'recentlyViewed',
  initialState,
  reducers: {
    clearRecentlyViewedError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadRecentlyViewed.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadRecentlyViewed.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.items = action.payload.items
        state.isGuest = action.payload.isGuest
      })
      .addCase(loadRecentlyViewed.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to load recently viewed listings.'
      })
    // `recordListingView` writes nothing to state: tracking a view must not
    // disturb the page the user is reading.
  },
})

export const { clearRecentlyViewedError } = recentlyViewedSlice.actions

export const selectRecentlyViewed = (state: RootState) => state.recentlyViewed.items
export const selectRecentlyViewedStatus = (state: RootState) => state.recentlyViewed.status
export const selectRecentlyViewedError = (state: RootState) => state.recentlyViewed.error
export const selectRecentlyViewedIsGuest = (state: RootState) => state.recentlyViewed.isGuest

export default recentlyViewedSlice.reducer
