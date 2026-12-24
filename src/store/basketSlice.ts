import {
  addBasketItem,
  BRAGS_PLATFORM_ID,
  BRAGS_PLATFORM_NAME,
  fetchBasket,
  mergeBasket,
  removeBasketItem,
  type BasketLineMeta,
  type BasketApiItem,
  type BasketCoupon,
} from '@/api/basket'
import { videoToListing } from '@/lib/videoListing'
import { getApiErrorMessage } from '@/api/client'
import type { RootState } from '@/store'
import type { Listing } from '@/types/catalogue'
import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface BasketEntry {
  listing: Listing
  quantity: number
  /** When the item was added, so the 60-minute window can be shown. */
  addedAt: number
  /**
   * When the server says the window closes, in ms. Authoritative, and the only
   * way the countdown can match Shnoup's (brief §06). Absent on local-only
   * entries added by a guest.
   */
  expiresAt?: number
}

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

/** Totals as the server reports them; all values are decimal strings. */
export interface BasketTotals {
  subtotal: string
  vatAmount: string
  discountAmount: string
  total: string
}

interface BasketState {
  items: BasketEntry[]
  /** Lines held server-side. Shape unverified; not yet rendered. */
  serverItems: BasketApiItem[]
  totals: BasketTotals | null
  cartId: string | null
  couponApplied: boolean
  appliedCoupons: BasketCoupon[]
  status: RequestStatus
  error: string | null
  /** The listing id currently being removed, so that row can show progress. */
  removingId: string | null
  /** The listing id currently being added, so its button can show progress. */
  addingId: string | null
  /** Set while a guest Basket is being folded into the account's. */
  merging: boolean
  /** Outcome of the last merge, so it can be reported once then dismissed. */
  mergeSummary: { merged: number; movedToWishlist: number } | null
}

const initialState: BasketState = {
  items: [],
  serverItems: [],
  totals: null,
  cartId: null,
  couponApplied: false,
  appliedCoupons: [],
  status: 'idle',
  error: null,
  removingId: null,
  addingId: null,
  merging: false,
  mergeSummary: null,
}

/**
 * Turns a server basket line into the entry the UI renders. A line is a full
 * feed item plus the basket fields, so the existing listing mapper is reused.
 */
export function basketItemToEntry(item: BasketApiItem): BasketEntry {
  const addedAt = item.basket_added_at * 1000
  return {
    listing: videoToListing(item),
    quantity: item.quantity,
    addedAt,
    expiresAt: Date.parse(item.expires_at) || addedAt + item.time_remaining_seconds * 1000,
  }
}

export interface BasketSnapshot {
  items: BasketApiItem[]
  totals: BasketTotals
  cartId: string | null
  couponApplied: boolean
  appliedCoupons: BasketCoupon[]
}

export const loadBasket = createAsyncThunk<BasketSnapshot, void, { rejectValue: string }>(
  'basket/loadBasket',
  async (_, { rejectWithValue, signal }) => {
    try {
      const res = await fetchBasket(signal)
      if (res.status === 'error') {
        return rejectWithValue(res.message ?? 'Unable to load your Basket.')
      }
      return {
        items: res.data ?? [],
        totals: {
          // The API returns the same figure under both names.
          subtotal: res.subtotal ?? res.sub_total ?? '0.00',
          vatAmount: res.vat_amount ?? '0.00',
          discountAmount: res.discount_amount ?? '0.00',
          total: res.total ?? '0.00',
        },
        cartId: res.cart_id ?? null,
        couponApplied: res.is_coupon_applied ?? false,
        appliedCoupons:
          res.applied_coupons ?? (res.applied_coupon ? [res.applied_coupon] : []),
      }
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load your Basket.'))
    }
  },
)

export interface MergeResult extends BasketSnapshot {
  merged: number
  movedToWishlist: number
}

/**
 * Folds the guest Basket held in this browser into the account's Basket, at
 * sign-in. The server returns the merged Basket in full, so its answer
 * replaces local state outright rather than being combined with it.
 */
export const mergeGuestBasket = createAsyncThunk<
  MergeResult,
  void,
  { state: RootState; rejectValue: string }
>('basket/mergeGuestBasket', async (_, { getState, rejectWithValue, signal }) => {
  try {
    const lines = getState()
      .basket.items.map((entry) => ({
        video_id: Number(entry.listing.id),
        quantity: entry.quantity,
      }))
      // Static fixture listings have no video id and cannot be merged.
      .filter((line) => Number.isInteger(line.video_id) && line.video_id > 0)

    const res = await mergeBasket({ items: lines, platform: BRAGS_PLATFORM_NAME }, signal)
    if (res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to merge your Basket.')
    }

    return {
      items: res.data ?? [],
      totals: {
        subtotal: res.subtotal ?? res.sub_total ?? '0.00',
        vatAmount: res.vat_amount ?? '0.00',
        discountAmount: res.discount_amount ?? '0.00',
        total: res.total ?? '0.00',
      },
      cartId: res.cart_id ?? null,
      couponApplied: res.is_coupon_applied ?? false,
      appliedCoupons: res.applied_coupons ?? (res.applied_coupon ? [res.applied_coupon] : []),
      merged: res.merged_count ?? 0,
      movedToWishlist: res.moved_to_wishlist_count ?? 0,
    }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to merge your Basket.'))
  }
})

export interface AddBasketArg {
  listing: Listing
  quantity?: number
}

export interface AddBasketResult extends AddBasketArg {
  /** Absent only if the server stops returning the window. */
  meta?: BasketLineMeta
}

/**
 * Adds a listing to the server-held Basket, then refreshes it so the totals and
 * the shared Shnoup copy stay in step. The local entry is added on success.
 */
export const addBasketLine = createAsyncThunk<
  AddBasketResult,
  AddBasketArg,
  { rejectValue: string }
>('basket/addBasketLine', async (arg, { dispatch, rejectWithValue, signal }) => {
  try {
    const quantity = arg.quantity ?? 1
    const res = await addBasketItem(
      {
        video_id: Number(arg.listing.id),
        quantity,
        platform: BRAGS_PLATFORM_ID,
      },
      signal,
    )
    if (res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to add this to your Basket.')
    }
    void dispatch(loadBasket())
    return { ...arg, meta: res.data }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to add this to your Basket.'))
  }
})

/**
 * Sets a line's quantity through the same POST endpoint, which echoes the
 * resulting quantity back. Whether the server treats the value as absolute or
 * additive is unconfirmed — the echoed figure is trusted either way, so the UI
 * never disagrees with the server.
 */
export const setBasketQuantity = createAsyncThunk<
  AddBasketResult,
  { listing: Listing; quantity: number },
  { rejectValue: string }
>('basket/setBasketQuantity', async (arg, { dispatch, rejectWithValue, signal }) => {
  try {
    const res = await addBasketItem(
      {
        video_id: Number(arg.listing.id),
        quantity: arg.quantity,
        platform: BRAGS_PLATFORM_ID,
      },
      signal,
    )
    if (res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to update the quantity.')
    }
    void dispatch(loadBasket())
    return { ...arg, meta: res.data }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to update the quantity.'))
  }
})

export interface RemoveBasketArg {
  /** The listing id as held in local state, e.g. "1". */
  id: string
  videoId: number
}

/**
 * Removes a line server-side, then refreshes the Basket so the totals and the
 * shared Shnoup copy stay in step. The local entry is dropped on success.
 */
export const removeBasketLine = createAsyncThunk<
  RemoveBasketArg,
  RemoveBasketArg,
  { rejectValue: string }
>('basket/removeBasketLine', async (arg, { dispatch, rejectWithValue, signal }) => {
  try {
    const res = await removeBasketItem({ video_id: arg.videoId }, signal)
    if (res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to remove this item.')
    }
    void dispatch(loadBasket())
    return arg
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to remove this item.'))
  }
})

const basketSlice = createSlice({
  name: 'basket',
  initialState,
  reducers: {
    addToBasket(state, action: PayloadAction<{ listing: Listing; quantity?: number }>) {
      const { listing, quantity = 1 } = action.payload
      const existing = state.items.find((item) => item.listing.id === listing.id)

      if (existing) {
        existing.quantity += quantity
        return
      }

      state.items.push({ listing, quantity, addedAt: Date.now() })
    },
    setQuantity(state, action: PayloadAction<{ id: string; quantity: number }>) {
      const entry = state.items.find((item) => item.listing.id === action.payload.id)
      if (entry) entry.quantity = Math.max(1, action.payload.quantity)
    },
    removeFromBasket(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.listing.id !== action.payload)
    },
    clearBasket(state) {
      state.items = []
    },
    clearBasketError(state) {
      state.error = null
    },
    clearMergeSummary(state) {
      state.mergeSummary = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadBasket.pending, (state) => {
        state.status = 'loading'
        state.error = null
        // The slice is persisted: a write interrupted by a reload would
        // otherwise leave that control disabled for good.
        state.removingId = null
        state.addingId = null
      })
      .addCase(loadBasket.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.serverItems = action.payload.items
        state.totals = action.payload.totals
        state.cartId = action.payload.cartId
        state.couponApplied = action.payload.couponApplied
        state.appliedCoupons = action.payload.appliedCoupons
        // The server copy is authoritative for a signed-in user, and it is
        // only fetched for one, so it replaces the rendered list outright.
        state.items = action.payload.items.map(basketItemToEntry)
      })
      .addCase(loadBasket.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to load your Basket.'
      })
      .addCase(mergeGuestBasket.pending, (state) => {
        state.merging = true
        state.error = null
      })
      .addCase(mergeGuestBasket.fulfilled, (state, action) => {
        state.merging = false
        state.error = null
        state.serverItems = action.payload.items
        state.items = action.payload.items.map(basketItemToEntry)
        state.totals = action.payload.totals
        state.cartId = action.payload.cartId
        state.couponApplied = action.payload.couponApplied
        state.appliedCoupons = action.payload.appliedCoupons
        state.status = 'succeeded'
        state.mergeSummary = {
          merged: action.payload.merged,
          movedToWishlist: action.payload.movedToWishlist,
        }
      })
      .addCase(mergeGuestBasket.rejected, (state, action) => {
        state.merging = false
        if (action.meta.aborted) return
        // The guest lines are left in place so nothing is lost on a failure.
        state.error = action.payload ?? 'Unable to merge your Basket.'
      })
      .addCase(addBasketLine.pending, (state, action) => {
        state.addingId = action.meta.arg.listing.id
        state.error = null
      })
      .addCase(addBasketLine.fulfilled, (state, action) => {
        state.addingId = null
        state.error = null
        const { listing, quantity = 1, meta } = action.payload

        // The server owns the 60-minute window; its timestamps are used so the
        // countdown matches Shnoup's exactly (brief §06).
        const addedAt = meta ? meta.basket_added_at * 1000 : Date.now()
        const expiresAt = meta
          ? Date.parse(meta.expires_at) || addedAt + meta.time_remaining_seconds * 1000
          : undefined

        const existing = state.items.find((item) => item.listing.id === listing.id)
        if (existing) {
          // The server reports the resulting quantity, so it replaces rather
          // than adds to what was there.
          existing.quantity = meta?.quantity ?? existing.quantity + quantity
          existing.addedAt = addedAt
          existing.expiresAt = expiresAt
        } else {
          state.items.push({
            listing,
            quantity: meta?.quantity ?? quantity,
            addedAt,
            expiresAt,
          })
        }
      })
      .addCase(addBasketLine.rejected, (state, action) => {
        state.addingId = null
        if (action.meta.aborted) return
        state.error = action.payload ?? 'Unable to add this to your Basket.'
      })
      .addCase(setBasketQuantity.pending, (state, action) => {
        state.addingId = action.meta.arg.listing.id
        state.error = null
      })
      .addCase(setBasketQuantity.fulfilled, (state, action) => {
        state.addingId = null
        state.error = null
        const { listing, meta } = action.payload
        const entry = state.items.find((item) => item.listing.id === listing.id)
        if (!entry) return
        entry.quantity = meta?.quantity ?? action.meta.arg.quantity
        if (meta) {
          entry.addedAt = meta.basket_added_at * 1000
          entry.expiresAt =
            Date.parse(meta.expires_at) ||
            meta.basket_added_at * 1000 + meta.time_remaining_seconds * 1000
        }
      })
      .addCase(setBasketQuantity.rejected, (state, action) => {
        state.addingId = null
        if (action.meta.aborted) return
        state.error = action.payload ?? 'Unable to update the quantity.'
      })
      .addCase(removeBasketLine.pending, (state, action) => {
        state.removingId = action.meta.arg.id
        state.error = null
      })
      .addCase(removeBasketLine.fulfilled, (state, action) => {
        state.removingId = null
        state.error = null
        state.items = state.items.filter((item) => item.listing.id !== action.payload.id)
      })
      .addCase(removeBasketLine.rejected, (state, action) => {
        state.removingId = null
        if (action.meta.aborted) return
        // The row stays put, so the user can see what failed and retry.
        state.error = action.payload ?? 'Unable to remove this item.'
      })
  },
})

export const {
  addToBasket,
  setQuantity,
  removeFromBasket,
  clearBasket,
  clearBasketError,
  clearMergeSummary,
} = basketSlice.actions

export const selectBasketItems = (state: RootState) => state.basket.items
export const selectBasketTotals = (state: RootState) => state.basket.totals
export const selectBasketCartId = (state: RootState) => state.basket.cartId
export const selectBasketStatus = (state: RootState) => state.basket.status
export const selectBasketError = (state: RootState) => state.basket.error
export const selectBasketCouponApplied = (state: RootState) => state.basket.couponApplied
export const selectBasketRemovingId = (state: RootState) => state.basket.removingId
export const selectBasketAddingId = (state: RootState) => state.basket.addingId
export const selectBasketMerging = (state: RootState) => state.basket.merging
export const selectBasketMergeSummary = (state: RootState) => state.basket.mergeSummary

export default basketSlice.reducer
