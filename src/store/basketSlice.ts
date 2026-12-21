import type { Listing } from '@/types/catalogue'
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface BasketEntry {
  listing: Listing
  quantity: number
  /** When the item was added, so the 60-minute window can be shown. */
  addedAt: number
}

interface BasketState {
  items: BasketEntry[]
}

const initialState: BasketState = { items: [] }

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
  },
})

export const { addToBasket, setQuantity, removeFromBasket, clearBasket } = basketSlice.actions
export default basketSlice.reducer
