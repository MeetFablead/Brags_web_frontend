import {
  fetchBasket,
  removeBasketItem,
  type BasketApiItem,
  type BasketCoupon,
} from '@/api/basket'
import { getApiErrorMessage } from '@/api/client'
import type { RootState } from '@/store'
import type { Listing } from '@/types/catalogue'
import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface BasketEntry {
  listing: Listing
  quantity: number
  /** When the item was added, so the 60-minute window can be shown. */
  addedAt: number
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
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadBasket.pending, (state) => {
        state.status = 'loading'
        state.error = null
        // The slice is persisted: a delete interrupted by a reload would
        // otherwise leave that row disabled for good.
        state.removingId = null
      })
      .addCase(loadBasket.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.serverItems = action.payload.items
        state.totals = action.payload.totals
        state.cartId = action.payload.cartId
        state.couponApplied = action.payload.couponApplied
        state.appliedCoupons = action.payload.appliedCoupons
      })
      .addCase(loadBasket.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to load your Basket.'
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

export const { addToBasket, setQuantity, removeFromBasket, clearBasket, clearBasketError } =
  basketSlice.actions

export const selectBasketItems = (state: RootState) => state.basket.items
export const selectBasketTotals = (state: RootState) => state.basket.totals
export const selectBasketCartId = (state: RootState) => state.basket.cartId
export const selectBasketStatus = (state: RootState) => state.basket.status
export const selectBasketError = (state: RootState) => state.basket.error
export const selectBasketCouponApplied = (state: RootState) => state.basket.couponApplied
export const selectBasketRemovingId = (state: RootState) => state.basket.removingId

export default basketSlice.reducer
