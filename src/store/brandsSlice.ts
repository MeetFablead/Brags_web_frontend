import type {
  Brand,
  BrandSeller,
  BrandsParams,
  Business,
  FollowTarget,
  SellerOption,
} from '@/api/brands'
import {
  brandsFrom,
  businessesFrom,
  fetchBrandById,
  fetchBrandSeller,
  fetchBrands,
  fetchBusinesses,
  fetchFollowedBrands,
  fetchPublicBrands,
  fetchSellersList,
  followBusiness,
  hasMoreBrands,
  isTruncatedBrandsPage,
  sellerOptionsFrom,
  unfollowBusiness,
} from '@/api/brands'
import { getApiErrorMessage } from '@/api/client'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { RootState } from '@/store'
import type { LocationQuery } from '@/store/locationSlice'

export const BRANDS_PER_PAGE = 20

type Status = 'idle' | 'loading' | 'succeeded' | 'failed'

interface BrandsState {
  items: Brand[]
  status: Status
  error: string | null
  currentPage: number
  hasMore: boolean
  /** Sellers behind brands, keyed by brand id, for the profile header. */
  sellers: Record<string, BrandSeller>
  sellerStatus: Record<string, Status>
  /** Individual brand profiles keyed by brand id (from `customer/brands/{id}`). */
  profiles: Record<string, Brand>
  /** Followed brands from `customer/brands/followed`. */
  followedBrands: Brand[]
  followStatus: Record<string, Status>
  followError: string | null
  /**
   * Registered businesses from `customer/businesses`.
   *
   * Kept apart from `items` (`customer/brands`). A brand is a storefront; a
   * business is the trader behind it, and only this route carries their phone,
   * WhatsApp, website and real `listing_count`, and never the system `Generic`
   * bucket. The businesses row and page read this one (spec §10.5).
   */
  businesses: Business[]
  businessesStatus: Status
  businessesError: string | null
  /** The "Report a Seller" dropdown. */
  sellerOptions: SellerOption[]
  sellerOptionsStatus: Status
  sellerOptionsError: string | null
}

const initialState: BrandsState = {
  items: [],
  status: 'idle',
  error: null,
  currentPage: 0,
  hasMore: false,
  sellers: {},
  sellerStatus: {},
  profiles: {},
  followedBrands: [],
  followStatus: {},
  followError: null,
  businesses: [],
  businessesStatus: 'idle',
  businessesError: null,
  sellerOptions: [],
  sellerOptionsStatus: 'idle',
  sellerOptionsError: null,
}

interface BrandsPageResult {
  items: Brand[]
  page: number
  hasMore: boolean
}

/**
 * Loads one page of brands.
 *
 * `page > 1` appends, so the View All grid can page through. The home row only
 * ever asks for page 1.
 *
 * A guest reads the public `brands` catalogue; a signed-in customer reads
 * `customer/brands`, which is the only route that personalises `is_followed`.
 * When that route comes back short of its own `total` — the truncation noted
 * on `fetchBrands` — the public catalogue is read instead, so a signed-in
 * customer never sees fewer businesses than a guest.
 */
/**
 * Registered businesses, optionally scoped to a location.
 *
 * Guests included: `customer/businesses` serves an unauthenticated request, so
 * there is no public/customer split to pick between as there is for brands.
 */
export const loadBusinesses = createAsyncThunk<
  Business[],
  (BrandsParams & LocationQuery) | void,
  { rejectValue: string }
>('brands/loadBusinesses', async (arg, { rejectWithValue, signal }) => {
  try {
    const res = await fetchBusinesses({ page: 1, per_page: 20, ...(arg ?? {}) }, signal)
    if (res?.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to load businesses.')
    }
    // The system `Generic` bucket is a catch-all, not a storefront.
    return businessesFrom(res).filter((business) => !business.is_system_generic)
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load businesses.'))
  }
})

export const loadBrands = createAsyncThunk<
  BrandsPageResult,
  { page?: number; perPage?: number } | void,
  { state: RootState; rejectValue: string }
>('brands/loadBrands', async (arg, { getState, rejectWithValue, signal }) => {
  const page = arg?.page ?? 1
  const params = { page, per_page: arg?.perPage ?? BRANDS_PER_PAGE }
  const signedIn = getState().auth.user !== null

  try {
    let res = signedIn
      ? await fetchBrands(params, signal, 'customer')
      : await fetchPublicBrands(params, signal)

    if (res?.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to load businesses.')
    }

    if (signedIn && isTruncatedBrandsPage(res)) {
      const fallback = await fetchPublicBrands(params, signal)
      if (fallback?.status !== 'error') res = fallback
    }

    return { items: brandsFrom(res), page, hasMore: hasMoreBrands(res) }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load businesses.'))
  }
})

/** The seller behind one brand — the only source of a seller's display name. */
export const loadBrandSeller = createAsyncThunk<
  { brandId: string; seller: BrandSeller },
  string,
  { rejectValue: string }
>('brands/loadBrandSeller', async (brandId, { rejectWithValue, signal }) => {
  try {
    const res = await fetchBrandSeller(brandId, signal)
    if (res?.status === 'error' || !res?.data) {
      return rejectWithValue(res?.message ?? 'Unable to load this seller.')
    }
    return { brandId, seller: res.data }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load this seller.'))
  }
})

export const loadBrandProfile = createAsyncThunk<
  { brandId: string; brand: Brand },
  string,
  { rejectValue: string }
>('brands/loadBrandProfile', async (brandId, { rejectWithValue, signal }) => {
  try {
    const res = await fetchBrandById(brandId, signal)
    if (res?.status === 'error' || !res?.data) {
      return rejectWithValue(res?.message ?? 'Unable to load brand profile.')
    }
    return { brandId, brand: res.data }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load brand profile.'))
  }
})

export const loadFollowedBrands = createAsyncThunk<Brand[], void, { rejectValue: string }>(
  'brands/loadFollowedBrands',
  async (_, { rejectWithValue, signal }) => {
    try {
      const res = await fetchFollowedBrands(signal)
      if (res?.status === 'error') {
        return rejectWithValue(res?.message ?? 'Unable to load followed businesses.')
      }
      return brandsFrom(res)
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load followed businesses.'))
    }
  },
)

export interface ToggleFollowArg {
  /** The id the profile is addressed by — a brand id unless `target` says otherwise. */
  brandId: string
  /** What the button currently shows, so the thunk knows which way to move. */
  currentlyFollowed: boolean
  /** `sellers` addresses the same business by its seller id instead. */
  target?: FollowTarget
}

/**
 * Follows or unfollows a business.
 *
 * The server's own `follower_count` is adopted rather than adjusted locally:
 * the same account may have followed from the app or another tab, and a count
 * nudged by one from a stale base would then be wrong on screen.
 */
export const toggleFollowBrand = createAsyncThunk<
  { brandId: string; isFollowed: boolean; followerCount?: number },
  ToggleFollowArg,
  { rejectValue: string }
>(
  'brands/toggleFollowBrand',
  async ({ brandId, currentlyFollowed, target = 'brands' }, { rejectWithValue, signal }) => {
    try {
      const res = currentlyFollowed
        ? await unfollowBusiness(brandId, target, signal)
        : await followBusiness(brandId, target, signal)

      if (res?.status === 'error') {
        return rejectWithValue(res.message ?? 'Could not update follow status. Please try again.')
      }

      return {
        brandId,
        // The server is the authority, but it does not always echo the flag
        // back; the requested state is the fallback.
        isFollowed: res.data?.is_followed ?? res.data?.is_saved ?? !currentlyFollowed,
        followerCount: res.data?.follower_count,
      }
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, 'Could not update follow status. Please try again.'),
      )
    }
  },
)

/** Options for the report dropdown. Requires a signed-in customer. */
export const loadSellerOptions = createAsyncThunk<SellerOption[], void, { rejectValue: string }>(
  'brands/loadSellerOptions',
  async (_, { rejectWithValue, signal }) => {
    try {
      const res = await fetchSellersList(signal)
      if (res?.status === 'error') {
        return rejectWithValue(res.message ?? 'Unable to load sellers.')
      }
      return sellerOptionsFrom(res)
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load sellers.'))
    }
  },
)

const brandsSlice = createSlice({
  name: 'brands',
  initialState,
  reducers: {
    clearFollowError(state) {
      state.followError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadBusinesses.pending, (state) => {
        state.businessesStatus = 'loading'
        state.businessesError = null
      })
      .addCase(loadBusinesses.fulfilled, (state, action) => {
        state.businessesStatus = 'succeeded'
        state.businessesError = null
        state.businesses = action.payload
      })
      .addCase(loadBusinesses.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.businessesStatus = 'failed'
        state.businessesError = action.payload ?? 'Unable to load businesses.'
        state.businesses = []
      })
      .addCase(loadBrands.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadBrands.fulfilled, (state, action) => {
        const { items, page, hasMore } = action.payload
        state.status = 'succeeded'
        state.error = null
        state.currentPage = page
        state.hasMore = hasMore
        if (page <= 1) {
          state.items = items
          return
        }
        // Paging can repeat a brand across pages; never render it twice.
        const seen = new Set(state.items.map((brand) => brand.brand_id))
        state.items = [...state.items, ...items.filter((brand) => !seen.has(brand.brand_id))]
      })
      .addCase(loadBrands.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to load businesses.'
      })

      .addCase(loadBrandSeller.pending, (state, action) => {
        state.sellerStatus[action.meta.arg] = 'loading'
      })
      .addCase(loadBrandSeller.fulfilled, (state, action) => {
        state.sellerStatus[action.payload.brandId] = 'succeeded'
        state.sellers[action.payload.brandId] = action.payload.seller
      })
      .addCase(loadBrandSeller.rejected, (state, action) => {
        state.sellerStatus[action.meta.arg] = 'failed'
      })

      .addCase(loadSellerOptions.pending, (state) => {
        state.sellerOptionsStatus = 'loading'
        state.sellerOptionsError = null
      })
      .addCase(loadSellerOptions.fulfilled, (state, action) => {
        state.sellerOptionsStatus = 'succeeded'
        state.sellerOptions = action.payload
      })
      .addCase(loadSellerOptions.rejected, (state, action) => {
        state.sellerOptionsStatus = 'failed'
        state.sellerOptionsError = action.payload ?? 'Unable to load sellers.'
      })
      .addCase(loadBrandProfile.fulfilled, (state, action) => {
        state.profiles[action.payload.brandId] = action.payload.brand
      })
      .addCase(loadFollowedBrands.fulfilled, (state, action) => {
        state.followedBrands = action.payload
      })
      .addCase(toggleFollowBrand.pending, (state, action) => {
        state.followStatus[action.meta.arg.brandId] = 'loading'
        state.followError = null
      })
      .addCase(toggleFollowBrand.fulfilled, (state, action) => {
        const { brandId, isFollowed, followerCount } = action.payload
        state.followStatus[brandId] = 'succeeded'

        const updateCount = (current: number | undefined) =>
          followerCount ?? Math.max(0, (current ?? 0) + (isFollowed ? 1 : -1))

        const item = state.items.find((b) => String(b.brand_id) === brandId)
        if (item) {
          item.is_followed = isFollowed
          item.follower_count = updateCount(item.follower_count)
        }
        if (state.profiles[brandId]) {
          state.profiles[brandId].is_followed = isFollowed
          state.profiles[brandId].follower_count = updateCount(
            state.profiles[brandId].follower_count,
          )
        }
        if (state.sellers[brandId]) {
          state.sellers[brandId].follower_count = updateCount(state.sellers[brandId].follower_count)
        }
        if (!isFollowed) {
          state.followedBrands = state.followedBrands.filter((b) => String(b.brand_id) !== brandId)
        } else {
          const sourceBrand = state.profiles[brandId] ?? item
          if (sourceBrand && !state.followedBrands.some((b) => String(b.brand_id) === brandId)) {
            state.followedBrands.unshift({ ...sourceBrand, is_followed: true })
          }
        }
      })
      .addCase(toggleFollowBrand.rejected, (state, action) => {
        state.followStatus[action.meta.arg.brandId] = 'failed'
        state.followError = action.payload ?? 'Could not update follow status. Please try again.'
      })
  },
})

export const { clearFollowError } = brandsSlice.actions
export default brandsSlice.reducer

export const selectBrands = (state: RootState) => state.brands.items
export const selectBusinesses = (state: RootState) => state.brands.businesses
export const selectBusinessesStatus = (state: RootState) => state.brands.businessesStatus
export const selectBusinessesError = (state: RootState) => state.brands.businessesError
export const selectBrandsStatus = (state: RootState) => state.brands.status
export const selectBrandsError = (state: RootState) => state.brands.error
export const selectBrandsHasMore = (state: RootState) => state.brands.hasMore
export const selectBrandsPage = (state: RootState) => state.brands.currentPage
export const selectSellerOptions = (state: RootState) => state.brands.sellerOptions
export const selectSellerOptionsStatus = (state: RootState) => state.brands.sellerOptionsStatus
export const selectSellerOptionsError = (state: RootState) => state.brands.sellerOptionsError
export const selectBrandSeller = (brandId: string) => (state: RootState) =>
  state.brands.sellers[brandId]
export const selectBrandSellerStatus = (brandId: string) => (state: RootState) =>
  state.brands.sellerStatus[brandId] ?? 'idle'
export const selectBrandProfile = (brandId: string) => (state: RootState) =>
  state.brands.profiles[brandId]
export const selectFollowedBrands = (state: RootState) => state.brands.followedBrands
export const selectFollowBusy = (brandId: string) => (state: RootState) =>
  state.brands.followStatus[brandId] === 'loading'
export const selectFollowError = (state: RootState) => state.brands.followError

/**
 * Whether a business is followed.
 *
 * Reads the brand profile first, then the list row, then the followed list, so
 * the button is correct after a follow and on a cold load of any of the three.
 */
export const selectIsFollowed = (brandId: string) => (state: RootState) => {
  const profile = state.brands.profiles[brandId]
  if (profile) return profile.is_followed
  const brand = state.brands.items.find((item) => String(item.brand_id) === brandId)
  if (brand) return brand.is_followed
  return state.brands.followedBrands.some((item) => String(item.brand_id) === brandId)
}

/** The follower count, from whichever record the last response updated. */
export const selectFollowerCount = (brandId: string) => (state: RootState) =>
  state.brands.profiles[brandId]?.follower_count ??
  state.brands.items.find((item) => String(item.brand_id) === brandId)?.follower_count
