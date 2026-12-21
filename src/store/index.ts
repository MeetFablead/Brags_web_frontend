import authReducer from '@/store/authSlice'
import basketReducer from '@/store/basketSlice'
import purchasedReducer from '@/store/purchasedSlice'
import savedBusinessesReducer from '@/store/savedBusinessesSlice'
import wishlistReducer from '@/store/wishlistSlice'
import { configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    basket: basketReducer,
    purchased: purchasedReducer,
    savedBusinesses: savedBusinessesReducer,
    wishlist: wishlistReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
