import {
  fetchPurchasedItems,
  markPurchasedItem,
  removePurchasedItem,
  type PurchasedApiItem,
} from '@/api/purchased'
import { getApiErrorMessage } from '@/api/client'
import { loadBasket } from '@/store/basketSlice'
import { videoToListing } from '@/lib/videoListing'
import type { Listing } from '@/types/catalogue'
import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface PurchasedEntry {
  listing: Listing
  markedAt: number
}

interface PurchasedState {
  items: PurchasedEntry[]
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  /** Listing id currently being marked, so one row's button can spin alone. */
  markingId: string | null
  /** Listing id currently being deleted, so one row's button can spin alone. */
  removingId: string | null
  /** The server's confirmation, shown once and dismissed. */
  lastMarkedMessage: string | null
}

const initialState: PurchasedState = {
  items: [],
  status: 'idle',
  error: null,
  markingId: null,
  removingId: null,
  lastMarkedMessage: null,
}

/**
 * Accepts unix seconds, a numeric string or an ISO date, because the field the
 * backend uses here is still unverified. Falls back to now so a record never
 * disappears from the list over an unreadable timestamp.
 */
function toTimestamp(value: number | string | undefined): number {
  if (typeof value === 'number') return value > 1e11 ? value : value * 1000
  if (typeof value === 'string') {
    const numeric = Number(value)
    if (Number.isFinite(numeric) && numeric > 0) return numeric > 1e11 ? numeric : numeric * 1000
    const parsed = Date.parse(value)
    if (!Number.isNaN(parsed)) return parsed
  }
  return Date.now()
}

export function purchasedItemToEntry(item: PurchasedApiItem): PurchasedEntry {
  return {
    listing: videoToListing(item),
    markedAt: toTimestamp(item.purchased_at ?? item.marked_at ?? item.date),
  }
}

/** Pulls the account's purchase history. Signed-in only. */
export const loadPurchasedItems = createAsyncThunk<PurchasedEntry[], void, { rejectValue: string }>(
  'purchased/loadPurchasedItems',
  async (_arg, { rejectWithValue, signal }) => {
    try {
      const response = await fetchPurchasedItems(signal)
      const items = response.data ?? []
      // A record without a usable id cannot be linked to or removed, so skip it.
      return items
        .filter((item) => Number.isInteger(item.id) && item.id > 0)
        .map(purchasedItemToEntry)
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Could not load your purchases.'))
    }
  },
)

export interface MarkPurchasedArg {
  /** The Basket/listing id, kept so the right row can be dropped on success. */
  id: string
  videoId: number
  listing: Listing
}

export interface MarkPurchasedPayloadResult {
  id: string
  listing: Listing
  message: string | null
}

/**
 * Marks a Basket line as purchased, server-side.
 *
 * The server moves the item out of the Basket, so this does not send a Basket
 * delete. It reloads the Basket instead, which is what brings the totals and
 * the remaining lines back in step, and reloads the purchase history so the
 * record carries the server's own timestamp rather than the browser's clock.
 */
export const markPurchasedLine = createAsyncThunk<
  MarkPurchasedPayloadResult,
  MarkPurchasedArg,
  { rejectValue: string }
>(
  'purchased/markPurchasedLine',
  async ({ id, videoId, listing }, { dispatch, rejectWithValue, signal }) => {
    try {
      const response = await markPurchasedItem({ video_id: videoId }, signal)
      void dispatch(loadBasket())
      void dispatch(loadPurchasedItems())
      return { id, listing, message: response.message ?? null }
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Could not mark this as purchased.'))
    }
  },
)

export interface RemovePurchasedArg {
  /** The listing id, kept so the right row can be dropped on success. */
  id: string
  videoId: number
}

export interface RemovePurchasedResult {
  id: string
  message: string | null
}

/**
 * Deletes a record from the purchase history, server-side.
 *
 * The row is dropped only once the server confirms, so a failed delete leaves
 * the list exactly as the account holds it rather than hiding a record that is
 * still there.
 */
export const removePurchasedLine = createAsyncThunk<
  RemovePurchasedResult,
  RemovePurchasedArg,
  { rejectValue: string }
>('purchased/removePurchasedLine', async ({ id, videoId }, { rejectWithValue, signal }) => {
  try {
    const response = await removePurchasedItem({ video_id: videoId }, signal)
    return { id, message: response.message ?? null }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Could not remove this purchase.'))
  }
})

/**
 * Consumer-managed history. Marking something purchased is a self-declaration,
 * not verification of an external transaction (brief §06).
 *
 * Marking goes through the API for a signed-in session. The local reducers
 * stay for guests, for the static fixture listings whose ids are not numeric
 * video ids, and for unmarking, which has no documented payload yet.
 */
const purchasedSlice = createSlice({
  name: 'purchased',
  initialState,
  reducers: {
    markPurchased(state, action: PayloadAction<Listing>) {
      if (state.items.some((item) => item.listing.id === action.payload.id)) return
      state.items.unshift({ listing: action.payload, markedAt: Date.now() })
    },
    unmarkPurchased(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.listing.id !== action.payload)
    },
    clearPurchasedError(state) {
      state.error = null
    },
    clearPurchasedMessage(state) {
      state.lastMarkedMessage = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadPurchasedItems.pending, (state) => {
        state.status = 'loading'
        state.error = null
        // A persisted id from a previous session would otherwise leave a row
        // stuck in its spinner.
        state.markingId = null
        state.removingId = null
      })
      .addCase(loadPurchasedItems.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.items = action.payload
      })
      .addCase(loadPurchasedItems.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.status = 'failed'
        state.error = action.payload ?? 'Could not load your purchases.'
      })
      .addCase(markPurchasedLine.pending, (state, action) => {
        state.markingId = action.meta.arg.id
        state.error = null
        state.lastMarkedMessage = null
      })
      .addCase(markPurchasedLine.fulfilled, (state, action) => {
        if (state.markingId === action.payload.id) state.markingId = null
        state.lastMarkedMessage = action.payload.message
        // Shown straight away; the loadPurchasedItems this thunk fired replaces
        // it with the server's own record a moment later.
        if (!state.items.some((item) => item.listing.id === action.payload.id)) {
          state.items.unshift({ listing: action.payload.listing, markedAt: Date.now() })
        }
      })
      .addCase(markPurchasedLine.rejected, (state, action) => {
        if (state.markingId === action.meta.arg.id) state.markingId = null
        if (action.meta.aborted) return
        // The Basket line is untouched, so the user can simply try again.
        state.error = action.payload ?? 'Could not mark this as purchased.'
      })
      .addCase(removePurchasedLine.pending, (state, action) => {
        state.removingId = action.meta.arg.id
        state.error = null
      })
      .addCase(removePurchasedLine.fulfilled, (state, action) => {
        if (state.removingId === action.payload.id) state.removingId = null
        state.items = state.items.filter((item) => item.listing.id !== action.payload.id)
      })
      .addCase(removePurchasedLine.rejected, (state, action) => {
        if (state.removingId === action.meta.arg.id) state.removingId = null
        if (action.meta.aborted) return
        state.error = action.payload ?? 'Could not remove this purchase.'
      })
  },
})

export const { markPurchased, unmarkPurchased, clearPurchasedError, clearPurchasedMessage } =
  purchasedSlice.actions
export const selectPurchasedMarkingId = (state: { purchased: PurchasedState }) =>
  state.purchased.markingId
export const selectPurchasedRemovingId = (state: { purchased: PurchasedState }) =>
  state.purchased.removingId
export const selectPurchasedError = (state: { purchased: PurchasedState }) => state.purchased.error
export const selectPurchasedMessage = (state: { purchased: PurchasedState }) =>
  state.purchased.lastMarkedMessage

export default purchasedSlice.reducer
