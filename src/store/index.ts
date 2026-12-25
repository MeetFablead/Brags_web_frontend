import { setupApiInterceptors } from '@/api/client'
import accountReducer from '@/store/accountSlice'
import authReducer, { signOut } from '@/store/authSlice'
import basketReducer from '@/store/basketSlice'
import cmsReducer from '@/store/cmsSlice'
import brandsReducer from '@/store/brandsSlice'
import catalogueReducer from '@/store/catalogueSlice'
import profileReducer from '@/store/profileSlice'
import purchasedReducer from '@/store/purchasedSlice'
import couponsReducer from '@/store/couponsSlice'
import legalReducer from '@/store/legalSlice'
import locationReducer from '@/store/locationSlice'
import notificationPreferencesReducer from '@/store/notificationPreferencesSlice'
import notificationsReducer from '@/store/notificationsSlice'
import recentlyViewedReducer from '@/store/recentlyViewedSlice'
import savedBusinessesReducer from '@/store/savedBusinessesSlice'
import shnouponsReducer from '@/store/shnouponsSlice'
import supportReducer from '@/store/supportSlice'
import wishlistReducer from '@/store/wishlistSlice'
import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  persistReducer,
  persistStore,
  type WebStorage,
} from 'redux-persist'

/** Explicit WebStorage adapter avoids Vite CJS/ESM default-export interop issues. */
const storage: WebStorage = {
  getItem: (key) => Promise.resolve(window.localStorage.getItem(key)),
  setItem: (key, value) => {
    window.localStorage.setItem(key, value)
    return Promise.resolve()
  },
  removeItem: (key) => {
    window.localStorage.removeItem(key)
    return Promise.resolve()
  },
}

const rootReducer = combineReducers({
  account: accountReducer,
  auth: authReducer,
  basket: basketReducer,
  cms: cmsReducer,
  // Not persisted: follower counts and is_followed must come from the server.
  brands: brandsReducer,
  catalogue: catalogueReducer,
  coupons: couponsReducer,
  legal: legalReducer,
  location: locationReducer,
  // Not persisted: the feed and its unread count must come from the server.
  notifications: notificationsReducer,
  // Not persisted either: settings follow the account, not the browser.
  notificationPreferences: notificationPreferencesReducer,
  profile: profileReducer,
  purchased: purchasedReducer,
  recentlyViewed: recentlyViewedReducer,
  savedBusinesses: savedBusinessesReducer,
  // Not persisted: revealed codes and expiry dates must come from the server.
  shnoupons: shnouponsReducer,
  support: supportReducer,
  wishlist: wishlistReducer,
})

const persistConfig = {
  key: 'brags-root',
  storage,
  whitelist: ['auth', 'basket', 'purchased', 'savedBusinesses', 'wishlist'],
}

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
})

export const persistor = persistStore(store)

setupApiInterceptors(
  () => store.getState().auth.token,
  () => store.dispatch(signOut()),
)

export type RootState = ReturnType<typeof rootReducer>
export type AppDispatch = typeof store.dispatch

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
