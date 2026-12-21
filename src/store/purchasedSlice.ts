import type { Listing } from '@/types/catalogue'
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface PurchasedEntry {
  listing: Listing
  markedAt: number
}

interface PurchasedState {
  items: PurchasedEntry[]
}

const initialState: PurchasedState = { items: [] }

/**
 * Consumer-managed history. Marking something purchased is a self-declaration,
 * not verification of an external transaction (brief §06).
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
  },
})

export const { markPurchased, unmarkPurchased } = purchasedSlice.actions
export default purchasedSlice.reducer
