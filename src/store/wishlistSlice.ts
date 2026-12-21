import type { Listing } from '@/types/catalogue'
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface WishlistState {
  items: Listing[]
}

const initialState: WishlistState = { items: [] }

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
  },
})

export const { toggleWishlist, removeFromWishlist } = wishlistSlice.actions
export default wishlistSlice.reducer
