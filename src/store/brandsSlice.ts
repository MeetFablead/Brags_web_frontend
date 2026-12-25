import type { Brand, BrandSeller, SellerOption } from '@/api/brands'
import {
  brandsFrom,
  fetchBrandSeller,
  fetchBrands,
  fetchPublicBrands,
  fetchSellersList,
  hasMoreBrands,
  isTruncatedBrandsPage,
  sellerOptionsFrom,
} from '@/api/brands'
import { getApiErrorMessage } from '@/api/client'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { RootState } from '@/store'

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
  reducers: {},
  extraReducers: (builder) => {
    builder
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
  },
})

export default brandsSlice.reducer

export const selectBrands = (state: RootState) => state.brands.items
export const selectBrandsStatus = (state: RootState) => state.brands.status
export const selectBrandsError = (state: RootState) => state.brands.error
export const selectBrandsHasMore = (state: RootState) => state.brands.hasMore
export const selectBrandsPage = (state: RootState) => state.brands.currentPage
export const selectSellerOptions = (state: RootState) => state.brands.sellerOptions
export const selectSellerOptionsStatus = (state: RootState) => state.brands.sellerOptionsStatus
export const selectSellerOptionsError = (state: RootState) => state.brands.sellerOptionsError
export const selectBrandSeller = (brandId: string) => (state: RootState) =>
  state.brands.sellers[brandId]
