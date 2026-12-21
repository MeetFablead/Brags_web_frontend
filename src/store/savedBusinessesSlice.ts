import type { BusinessSummary } from '@/types/catalogue'
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface SavedBusinessesState {
  items: BusinessSummary[]
}

const initialState: SavedBusinessesState = { items: [] }

const savedBusinessesSlice = createSlice({
  name: 'savedBusinesses',
  initialState,
  reducers: {
    toggleSavedBusiness(state, action: PayloadAction<BusinessSummary>) {
      const index = state.items.findIndex((item) => item.id === action.payload.id)
      if (index >= 0) state.items.splice(index, 1)
      else state.items.push(action.payload)
    },
    removeSavedBusiness(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload)
    },
  },
})

export const { toggleSavedBusiness, removeSavedBusiness } = savedBusinessesSlice.actions
export default savedBusinessesSlice.reducer
