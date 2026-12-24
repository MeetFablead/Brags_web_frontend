import { getApiErrorMessage } from '@/api/client'
import {
  applyCoupon,
  fetchCoupons,
  isCouponRedeemable,
  removeCoupon,
  type AppliedCoupon,
  type Coupon,
} from '@/api/coupons'
import type { RootState } from '@/store'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

interface CouponsState {
  items: Coupon[]
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  /** The code the user last copied, so one chip can confirm on its own. */
  copiedCode: string | null
  /** The server's calculation for the code currently applied. */
  applied: AppliedCoupon | null
  /** The server's confirmation message for the applied code. */
  appliedMessage: string | null
  applyStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
  applyError: string | null
  /** Which code is in flight, so one row's button spins alone. */
  applyingCode: string | null
  removeStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
  removeError: string | null
  /** The server's removal confirmation, shown once and dismissed. */
  removedMessage: string | null
}

const initialState: CouponsState = {
  items: [],
  status: 'idle',
  error: null,
  copiedCode: null,
  applied: null,
  appliedMessage: null,
  applyStatus: 'idle',
  applyError: null,
  applyingCode: null,
  removeStatus: 'idle',
  removeError: null,
  removedMessage: null,
}

/** Pulls the consumer's available discount codes. Signed-in only. */
export const loadCoupons = createAsyncThunk<Coupon[], void, { rejectValue: string }>(
  'coupons/loadCoupons',
  async (_arg, { rejectWithValue, signal }) => {
    try {
      const response = await fetchCoupons(signal)
      // A record without a code cannot be shown or copied, so skip it.
      return (response.data ?? []).filter(
        (coupon) => typeof coupon.code === 'string' && coupon.code.length > 0,
      )
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Could not load your discount codes.'))
    }
  },
)

export interface ApplyCouponArg {
  code: string
  cartTotal: number
}

export interface ApplyCouponResult {
  applied: AppliedCoupon
  message: string | null
}

/**
 * Applies a discount code to the current Basket total.
 *
 * The server returns the discount and the new total; those figures are stored
 * verbatim and never recomputed here, so the client cannot drift from what the
 * backend would charge.
 */
export const applyCouponCode = createAsyncThunk<
  ApplyCouponResult,
  ApplyCouponArg,
  { rejectValue: string }
>('coupons/applyCouponCode', async ({ code, cartTotal }, { rejectWithValue, signal }) => {
  try {
    const response = await applyCoupon({ code, cart_total: cartTotal }, signal)
    if (!response.data) {
      // A 200 with no data means the code was refused without an HTTP error.
      return rejectWithValue(response.message ?? 'That code could not be applied.')
    }
    return { applied: response.data, message: response.message ?? null }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'That code could not be applied.'))
  }
})

/**
 * Removes the applied discount code, server-side.
 *
 * The response's `data` is discarded on purpose: every field comes back zeroed
 * with `code: null`, so it describes nothing. Treating `new_total: 0` as a
 * real total would put £0.00 on screen, which the brief forbids. The Basket's
 * own untouched totals take over once the discount is cleared.
 */
export const removeCouponCode = createAsyncThunk<
  string | null,
  { code: string },
  { rejectValue: string }
>('coupons/removeCouponCode', async ({ code }, { rejectWithValue, signal }) => {
  try {
    const response = await removeCoupon({ code }, signal)
    return response.message ?? null
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Could not remove that code.'))
  }
})

/**
 * Available discount codes.
 *
 * Not persisted: codes expire and their usage counts move, so a stale list
 * from a previous session would be worse than an empty one.
 */
const couponsSlice = createSlice({
  name: 'coupons',
  initialState,
  reducers: {
    couponCopied(state, action: { payload: string }) {
      state.copiedCode = action.payload
    },
    clearCouponsError(state) {
      state.error = null
    },
    clearApplyError(state) {
      state.applyError = null
      if (state.applyStatus === 'failed') state.applyStatus = 'idle'
    },
    clearRemoveError(state) {
      state.removeError = null
      if (state.removeStatus === 'failed') state.removeStatus = 'idle'
    },
    clearRemovedMessage(state) {
      state.removedMessage = null
    },
    /**
     * Drops the applied code from the client's view only.
     *
     * Used for codes that were never sent to the server, and as the shared
     * reset that `removeCouponCode.fulfilled` reuses.
     */
    clearAppliedCoupon(state) {
      state.applied = null
      state.appliedMessage = null
      state.applyStatus = 'idle'
      state.applyError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCoupons.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadCoupons.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.items = action.payload
      })
      .addCase(loadCoupons.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.status = 'failed'
        state.error = action.payload ?? 'Could not load your discount codes.'
      })
      .addCase(applyCouponCode.pending, (state, action) => {
        state.applyStatus = 'loading'
        state.applyError = null
        state.applyingCode = action.meta.arg.code
        // A new code supersedes the last removal notice.
        state.removedMessage = null
        state.removeError = null
      })
      .addCase(applyCouponCode.fulfilled, (state, action) => {
        state.applyStatus = 'succeeded'
        state.applyError = null
        state.applyingCode = null
        state.applied = action.payload.applied
        state.appliedMessage = action.payload.message
      })
      .addCase(applyCouponCode.rejected, (state, action) => {
        state.applyingCode = null
        if (action.meta.aborted) return
        state.applyStatus = 'failed'
        state.applyError = action.payload ?? 'That code could not be applied.'
        // A refused code must not leave an earlier discount on screen.
        state.applied = null
        state.appliedMessage = null
      })
      .addCase(removeCouponCode.pending, (state) => {
        state.removeStatus = 'loading'
        state.removeError = null
      })
      .addCase(removeCouponCode.fulfilled, (state, action) => {
        state.removeStatus = 'succeeded'
        state.removeError = null
        // Same reset as clearAppliedCoupon; the zeroed `data` is not stored.
        state.applied = null
        state.appliedMessage = null
        state.applyStatus = 'idle'
        state.applyError = null
        state.removedMessage = action.payload
      })
      .addCase(removeCouponCode.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.removeStatus = 'failed'
        // The code stays applied, because the server still holds it.
        state.removeError = action.payload ?? 'Could not remove that code.'
      })
  },
})

export const {
  couponCopied,
  clearCouponsError,
  clearApplyError,
  clearAppliedCoupon,
  clearRemoveError,
  clearRemovedMessage,
} = couponsSlice.actions

export const selectCoupons = (state: RootState) => state.coupons.items
export const selectCouponsStatus = (state: RootState) => state.coupons.status
export const selectCouponsError = (state: RootState) => state.coupons.error
export const selectCopiedCoupon = (state: RootState) => state.coupons.copiedCode
export const selectAppliedCoupon = (state: RootState) => state.coupons.applied
export const selectAppliedCouponMessage = (state: RootState) => state.coupons.appliedMessage
export const selectApplyCouponStatus = (state: RootState) => state.coupons.applyStatus
export const selectApplyCouponError = (state: RootState) => state.coupons.applyError
export const selectApplyingCouponCode = (state: RootState) => state.coupons.applyingCode
export const selectRemoveCouponStatus = (state: RootState) => state.coupons.removeStatus
export const selectRemoveCouponError = (state: RootState) => state.coupons.removeError
export const selectRemovedCouponMessage = (state: RootState) => state.coupons.removedMessage

/** Only the codes usable right now; expired and spent ones are not shown. */
export const selectRedeemableCoupons = (state: RootState) =>
  state.coupons.items.filter((coupon) => isCouponRedeemable(coupon))

export default couponsSlice.reducer
