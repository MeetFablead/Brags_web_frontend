import {
  fetchCategoryById,
  fetchCategoryTree,
  searchCategories,
  type ApiCategory,
  type CategoryDetail,
  type CategorySearchResult,
} from '@/api/catalogue'
import { getApiErrorMessage } from '@/api/client'
import type { RootState } from '@/store'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

interface CatalogueState {
  categories: ApiCategory[]
  status: RequestStatus
  error: string | null
  /** Type-ahead matches for the header search panel. */
  searchResults: CategorySearchResult[]
  searchStatus: RequestStatus
  searchError: string | null
  /** The category currently open on the category page. */
  detail: CategoryDetail | null
  detailStatus: RequestStatus
  detailError: string | null
}

const initialState: CatalogueState = {
  categories: [],
  status: 'idle',
  error: null,
  searchResults: [],
  searchStatus: 'idle',
  searchError: null,
  detail: null,
  detailStatus: 'idle',
  detailError: null,
}

/** Depth-first lookup through the cached tree, used to turn a slug into an id. */
export function findCategoryBySlug(
  categories: ApiCategory[],
  slug: string,
): ApiCategory | undefined {
  for (const category of categories) {
    if (category.slug === slug) return category
    const match = findCategoryBySlug(category.children, slug)
    if (match) return match
  }
  return undefined
}

export const fetchCategories = createAsyncThunk<
  ApiCategory[],
  void,
  { rejectValue: string }
>('catalogue/fetchCategories', async (_, { rejectWithValue }) => {
  try {
    const res = await fetchCategoryTree()
    if (res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to load categories.')
    }
    return res.data ?? []
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load categories.'))
  }
})

export const searchCategorySuggestions = createAsyncThunk<
  CategorySearchResult[],
  string,
  { rejectValue: string }
>('catalogue/searchCategories', async (query, { rejectWithValue, signal }) => {
  try {
    const res = await searchCategories(query, signal)
    if (res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to search categories.')
    }
    return res.data ?? []
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to search categories.'))
  }
})

export const fetchCategoryDetail = createAsyncThunk<
  CategoryDetail,
  number,
  { rejectValue: string }
>('catalogue/fetchCategoryDetail', async (id, { rejectWithValue }) => {
  try {
    const res = await fetchCategoryById(id)
    if (res.status === 'error' || !res.data) {
      return rejectWithValue(res.message ?? 'Category not found.')
    }
    return res.data
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load this category.'))
  }
})

const catalogueSlice = createSlice({
  name: 'catalogue',
  initialState,
  reducers: {
    clearCategorySuggestions(state) {
      state.searchResults = []
      state.searchStatus = 'idle'
      state.searchError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.categories = action.payload
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to load categories.'
      })
      .addCase(fetchCategoryDetail.pending, (state) => {
        state.detailStatus = 'loading'
        state.detailError = null
      })
      .addCase(fetchCategoryDetail.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded'
        state.detailError = null
        state.detail = action.payload
      })
      .addCase(fetchCategoryDetail.rejected, (state, action) => {
        state.detailStatus = 'failed'
        state.detailError = action.payload ?? 'Unable to load this category.'
        state.detail = null
      })
      .addCase(searchCategorySuggestions.pending, (state) => {
        state.searchStatus = 'loading'
        state.searchError = null
      })
      .addCase(searchCategorySuggestions.fulfilled, (state, action) => {
        state.searchStatus = 'succeeded'
        state.searchError = null
        state.searchResults = action.payload
      })
      .addCase(searchCategorySuggestions.rejected, (state, action) => {
        // A superseded keystroke aborts the in-flight request; that is not an error.
        if (action.meta.aborted) return
        state.searchStatus = 'failed'
        state.searchError = action.payload ?? 'Unable to search categories.'
        state.searchResults = []
      })
  },
})

export const { clearCategorySuggestions } = catalogueSlice.actions

export const selectCategories = (state: RootState) => state.catalogue.categories
export const selectCategoriesStatus = (state: RootState) => state.catalogue.status
export const selectCategoriesError = (state: RootState) => state.catalogue.error
export const selectCategorySuggestions = (state: RootState) => state.catalogue.searchResults
export const selectCategorySearchStatus = (state: RootState) => state.catalogue.searchStatus
export const selectCategorySearchError = (state: RootState) => state.catalogue.searchError
export const selectCategoryDetail = (state: RootState) => state.catalogue.detail
export const selectCategoryDetailStatus = (state: RootState) => state.catalogue.detailStatus
export const selectCategoryDetailError = (state: RootState) => state.catalogue.detailError

export default catalogueSlice.reducer
