import {
  fetchCategoryById,
  fetchCategoryTree,
  fetchVideoById,
  fetchVideoFeed,
  searchCategories,
  searchVideos,
  type SearchBrand,
  type VideoSearchParams,
  type ApiCategory,
  type CategoryDetail,
  type CategorySearchResult,
  type VideoFeedPage,
  type VideoFeedParams,
  type VideoItem,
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
  /** The shared discovery feed shown in the homepage's featured section. */
  videos: VideoItem[]
  videosStatus: RequestStatus
  videosError: string | null
  videosTotal: number
  videosPages: number
  videosPage: number
  /** The single feed item open on the listing page. */
  videoDetail: VideoItem | null
  videoDetailStatus: RequestStatus
  videoDetailError: string | null
  /** Feed items for the category page, kept apart from the homepage feed. */
  categoryVideos: VideoItem[]
  categoryVideosStatus: RequestStatus
  categoryVideosError: string | null
  /** Keyword search results for the search results page. */
  videoSearchResults: VideoItem[]
  videoSearchBrands: SearchBrand[]
  /** The term the API echoed back, so a stale render is detectable. */
  videoSearchQuery: string
  videoSearchStatus: RequestStatus
  videoSearchError: string | null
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
  videos: [],
  videosStatus: 'idle',
  videosError: null,
  videosTotal: 0,
  videosPages: 0,
  videosPage: 1,
  videoDetail: null,
  videoDetailStatus: 'idle',
  videoDetailError: null,
  categoryVideos: [],
  categoryVideosStatus: 'idle',
  categoryVideosError: null,
  videoSearchResults: [],
  videoSearchBrands: [],
  videoSearchQuery: '',
  videoSearchStatus: 'idle',
  videoSearchError: null,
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

export const fetchVideos = createAsyncThunk<
  VideoFeedPage,
  VideoFeedParams | undefined,
  { rejectValue: string }
>('catalogue/fetchVideos', async (params, { rejectWithValue, signal }) => {
  try {
    const res = await fetchVideoFeed(params ?? {}, signal)
    if (res.status === 'error' || !res.data) {
      return rejectWithValue(res.message ?? 'Unable to load discoveries.')
    }
    return res.data
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load discoveries.'))
  }
})

export const fetchVideoDetail = createAsyncThunk<
  VideoItem,
  number,
  { rejectValue: string }
>('catalogue/fetchVideoDetail', async (id, { rejectWithValue, signal }) => {
  try {
    const res = await fetchVideoById(id, signal)
    if (res.status === 'error' || !res.data) {
      return rejectWithValue(res.message ?? 'Listing not found.')
    }
    return res.data
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load this listing.'))
  }
})

/**
 * How many feed items to pull for a category page. The API is not yet known to
 * filter by category, so a generous page is fetched and narrowed on the client;
 * once `category_id` is honoured server-side this can drop back to one page.
 */
const CATEGORY_FEED_PER_PAGE = 100

export interface CategoryVideosArg {
  categoryId: number
  childCategoryId?: number
}

export const fetchCategoryVideos = createAsyncThunk<
  VideoItem[],
  CategoryVideosArg,
  { rejectValue: string }
>(
  'catalogue/fetchCategoryVideos',
  async ({ categoryId, childCategoryId }, { rejectWithValue, signal }) => {
    try {
      const res = await fetchVideoFeed(
        {
          page: 1,
          per_page: CATEGORY_FEED_PER_PAGE,
          category_id: categoryId,
          ...(childCategoryId !== undefined ? { child_category_id: childCategoryId } : {}),
        },
        signal,
      )
      if (res.status === 'error' || !res.data) {
        return rejectWithValue(res.message ?? 'Unable to load listings.')
      }
      return res.data.items
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load listings.'))
    }
  },
)

export interface VideoSearchPayload {
  query: string
  videos: VideoItem[]
  brands: SearchBrand[]
}

export const searchVideoResults = createAsyncThunk<
  VideoSearchPayload,
  VideoSearchParams,
  { rejectValue: string }
>('catalogue/searchVideos', async (params, { rejectWithValue, signal }) => {
  try {
    const res = await searchVideos(params, signal)
    if (res.status === 'error' || !res.data) {
      return rejectWithValue(res.message ?? 'Unable to search right now.')
    }
    return {
      query: res.query ?? params.q,
      videos: res.data.videos ?? [],
      brands: res.data.brands ?? [],
    }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to search right now.'))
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
      .addCase(fetchVideos.pending, (state) => {
        state.videosStatus = 'loading'
        state.videosError = null
      })
      .addCase(fetchVideos.fulfilled, (state, action) => {
        state.videosStatus = 'succeeded'
        state.videosError = null
        state.videos = action.payload.items
        state.videosTotal = action.payload.total
        state.videosPages = action.payload.pages
        state.videosPage = action.payload.current_page
      })
      .addCase(fetchVideos.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.videosStatus = 'failed'
        state.videosError = action.payload ?? 'Unable to load discoveries.'
      })
      .addCase(fetchVideoDetail.pending, (state) => {
        state.videoDetailStatus = 'loading'
        state.videoDetailError = null
      })
      .addCase(fetchVideoDetail.fulfilled, (state, action) => {
        state.videoDetailStatus = 'succeeded'
        state.videoDetailError = null
        state.videoDetail = action.payload
      })
      .addCase(fetchVideoDetail.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.videoDetailStatus = 'failed'
        state.videoDetailError = action.payload ?? 'Unable to load this listing.'
        state.videoDetail = null
      })
      .addCase(fetchCategoryVideos.pending, (state) => {
        state.categoryVideosStatus = 'loading'
        state.categoryVideosError = null
      })
      .addCase(fetchCategoryVideos.fulfilled, (state, action) => {
        state.categoryVideosStatus = 'succeeded'
        state.categoryVideosError = null
        state.categoryVideos = action.payload
      })
      .addCase(fetchCategoryVideos.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.categoryVideosStatus = 'failed'
        state.categoryVideosError = action.payload ?? 'Unable to load listings.'
        state.categoryVideos = []
      })
      .addCase(searchVideoResults.pending, (state) => {
        state.videoSearchStatus = 'loading'
        state.videoSearchError = null
      })
      .addCase(searchVideoResults.fulfilled, (state, action) => {
        state.videoSearchStatus = 'succeeded'
        state.videoSearchError = null
        state.videoSearchQuery = action.payload.query
        state.videoSearchResults = action.payload.videos
        state.videoSearchBrands = action.payload.brands
      })
      .addCase(searchVideoResults.rejected, (state, action) => {
        // A superseded keystroke aborts the in-flight request; not an error.
        if (action.meta.aborted) return
        state.videoSearchStatus = 'failed'
        state.videoSearchError = action.payload ?? 'Unable to search right now.'
        state.videoSearchResults = []
        state.videoSearchBrands = []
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
export const selectVideos = (state: RootState) => state.catalogue.videos
export const selectVideosStatus = (state: RootState) => state.catalogue.videosStatus
export const selectVideosError = (state: RootState) => state.catalogue.videosError
export const selectVideosTotal = (state: RootState) => state.catalogue.videosTotal
export const selectVideoDetail = (state: RootState) => state.catalogue.videoDetail
export const selectVideoDetailStatus = (state: RootState) => state.catalogue.videoDetailStatus
export const selectVideoDetailError = (state: RootState) => state.catalogue.videoDetailError
export const selectCategoryVideos = (state: RootState) => state.catalogue.categoryVideos
export const selectCategoryVideosStatus = (state: RootState) =>
  state.catalogue.categoryVideosStatus
export const selectCategoryVideosError = (state: RootState) => state.catalogue.categoryVideosError
export const selectVideoSearchResults = (state: RootState) => state.catalogue.videoSearchResults
export const selectVideoSearchBrands = (state: RootState) => state.catalogue.videoSearchBrands
export const selectVideoSearchQuery = (state: RootState) => state.catalogue.videoSearchQuery
export const selectVideoSearchStatus = (state: RootState) => state.catalogue.videoSearchStatus
export const selectVideoSearchError = (state: RootState) => state.catalogue.videoSearchError

export default catalogueSlice.reducer
