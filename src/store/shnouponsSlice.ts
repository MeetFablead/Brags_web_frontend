import { getApiErrorMessage } from '@/api/client'
import {
  fetchShnoupons,
  isMissingListingError,
  revealShnoupon,
  type Shnoupon,
  type ShnouponsPagination,
  type ShnouponsParams,
} from '@/api/shnoupons'
import type { RootState } from '@/store'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

interface ShnouponsState {
  items: Shnoupon[]
  pagination: ShnouponsPagination
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  /** The offer currently being revealed, for a per-card busy state. */
  revealingId: number | null
  revealError: string | null
  /** The code just copied, so one card at a time shows "Copied". */
  copiedCode: string | null
}

const initialPagination: ShnouponsPagination = {
  current_page: 1,
  per_page: 20,
  total: 0,
  last_page: 1,
}

const initialState: ShnouponsState = {
  items: [],
  pagination: initialPagination,
  status: 'idle',
  error: null,
  revealingId: null,
  revealError: null,
  copiedCode: null,
}

interface ShnouponsResult {
  items: Shnoupon[]
  pagination: ShnouponsPagination
}

/** Loads a page of the public Shnoupon list. */
export const loadShnoupons = createAsyncThunk<
  ShnouponsResult,
  ShnouponsParams | undefined,
  { rejectValue: string }
>('shnoupons/load', async (params, { rejectWithValue, signal }) => {
  try {
    const response = await fetchShnoupons(params, signal)
    if (response.status === 'error' || !response.data) {
      return rejectWithValue(response.message ?? 'Could not load the latest Shnoupons.')
    }

    const data = response.data
    return {
      items: Array.isArray(data.shnoupons) ? data.shnoupons : [],
      pagination: { ...initialPagination, ...data.pagination },
    }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Could not load the latest Shnoupons.'))
  }
})

interface RevealResult {
  id: number
  code: string | null
}

/**
 * Reveals one Shnoupon's code.
 *
 * Not optimistic: there is no code to show until the server sends one, so the
 * card stays locked until this resolves. When the response carries no `code`,
 * the list is re-read, which is the only other way to pick the code up.
 */
export const revealShnouponCode = createAsyncThunk<RevealResult, number, { rejectValue: string }>(
  'shnoupons/reveal',
  async (id, { dispatch, rejectWithValue, signal }) => {
    try {
      const response = await revealShnoupon(id, signal)
      if (response.status === 'error') {
        return rejectWithValue(response.message ?? 'Could not reveal this Shnoupon.')
      }

      const code = response.data?.code ?? null
      if (code === null) void dispatch(loadShnoupons())

      return { id, code }
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Could not reveal this Shnoupon.'))
    }
  },
)

const shnouponsSlice = createSlice({
  name: 'shnoupons',
  initialState,
  reducers: {
    shnouponCopied(state, action: { payload: string }) {
      state.copiedCode = action.payload
    },
    clearShnouponsError(state) {
      state.error = null
      if (state.status === 'failed') state.status = 'idle'
    },
    clearRevealError(state) {
      state.revealError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadShnoupons.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadShnoupons.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.items = action.payload.items
        state.pagination = action.payload.pagination
      })
      .addCase(loadShnoupons.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.status = 'failed'
        state.error = action.payload ?? 'Could not load the latest Shnoupons.'
      })

      .addCase(revealShnouponCode.pending, (state, action) => {
        state.revealingId = action.meta.arg
        state.revealError = null
      })
      .addCase(revealShnouponCode.fulfilled, (state, action) => {
        state.revealingId = null
        state.revealError = null
        const row = state.items.find((item) => item.id === action.payload.id)
        // A null code means the reload dispatched above will carry it instead.
        if (row && action.payload.code !== null) {
          row.code = action.payload.code
          row.is_revealed = true
        }
      })
      .addCase(revealShnouponCode.rejected, (state, action) => {
        state.revealingId = null
        if (action.meta.aborted) return

        /*
         * "Shnoupon listing not found." means the offer has no product behind
         * it, so it can never be revealed. Drop it rather than leaving a card
         * that fails every time it is pressed — the discount-key filter in the
         * component catches most of these, and this catches the rest.
         */
        if (isMissingListingError(action.payload)) {
          state.items = state.items.filter((item) => item.id !== action.meta.arg)
          state.revealError = null
          return
        }

        state.revealError = action.payload ?? 'Could not reveal this Shnoupon.'
      })
  },
})

export const { shnouponCopied, clearShnouponsError, clearRevealError } = shnouponsSlice.actions

export const selectShnoupons = (state: RootState) => state.shnoupons.items
export const selectShnouponsPagination = (state: RootState) => state.shnoupons.pagination
export const selectShnouponsStatus = (state: RootState) => state.shnoupons.status
export const selectShnouponsError = (state: RootState) => state.shnoupons.error
export const selectShnouponRevealingId = (state: RootState) => state.shnoupons.revealingId
export const selectShnouponRevealError = (state: RootState) => state.shnoupons.revealError
export const selectShnouponCopiedCode = (state: RootState) => state.shnoupons.copiedCode

export default shnouponsSlice.reducer
