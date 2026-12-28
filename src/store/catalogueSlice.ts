import {
  aiSearch,
  aiWebSearch,
  fetchCategoryById,
  fetchSearchSuggestions,
  fetchCategoryTree,
  fetchVideoById,
  fetchVideoFeed,
  searchCategories,
  searchVideos,
  type AiAppliedFilters,
  type AiSearchPayload,
  type SearchFacet,
  type SearchSuggestionsData,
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
import type { LocationQuery } from '@/store/locationSlice'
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
  /**
   * Feed items for the full-page browsing screens — Browse and Shnoupons.
   *
   * Kept apart from `videos` for the same reason `categoryVideos` is: those
   * screens ask for a much larger page than the homepage row, and writing that
   * into the shared feed would leave the homepage rendering a carousel of
   * fifty cards. Only one of these screens is ever on screen at a time, so
   * they share one slot and each refetches with its own params on mount.
   */
  browseVideos: VideoItem[]
  browseVideosStatus: RequestStatus
  browseVideosError: string | null
  browseVideosTotal: number
  /**
   * Listings carrying a Shnoupon, for the homepage row and the Offers page.
   *
   * Queried with `shnoupons_only=1` rather than sieved out of `videos`: the
   * shared feed is a page of the newest records, and whether any of them
   * happens to carry a code is luck. Held in its own slot so the row survives
   * the featured feed being refetched with different params.
   */
  shnouponVideos: VideoItem[]
  shnouponVideosStatus: RequestStatus
  shnouponVideosError: string | null
  /**
   * Feed items the businesses row is gathered from. The API has no businesses
   * endpoint, so they are collected from a wide page of listings; it is held
   * apart from `videos` so the homepage product rows keep their own paging.
   */
  businessVideos: VideoItem[]
  businessVideosStatus: RequestStatus
  businessVideosError: string | null
  /** Published listings fetched directly for one brand (`customer/videos?brand_id=...`). */
  brandVideos: Record<string, VideoItem[]>
  brandVideosStatus: Record<string, RequestStatus>
  /** Keyword search results for the search results page. */
  videoSearchResults: VideoItem[]
  videoSearchBrands: SearchBrand[]
  /** The term the API echoed back, so a stale render is detectable. */
  videoSearchQuery: string
  videoSearchStatus: RequestStatus
  videoSearchError: string | null

  /** Ask Wyn search (`search/ai`). */
  aiRegistered: VideoItem[]
  aiWebCards: VideoItem[]
  aiSuggestions: string[]
  aiAppliedFilters: AiAppliedFilters | null
  aiTotal: number
  aiPage: number
  aiPages: number
  aiStatus: RequestStatus
  aiError: string | null
  /** Category refinements the server offered for this search. */
  aiFacets: SearchFacet[]
  /**
   * External web cards, fetched separately from the registered results so the
   * slow half of the search cannot hold up the fast half.
   */
  aiWebStatus: RequestStatus

  /** Header type-ahead (`search/suggestions`). */
  suggestTerms: string[]
  suggestCategories: SearchSuggestionsData['categories']
  suggestBusinesses: SearchSuggestionsData['businesses']
  suggestStatus: RequestStatus
  suggestError: string | null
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
  browseVideos: [],
  browseVideosStatus: 'idle',
  browseVideosError: null,
  browseVideosTotal: 0,
  shnouponVideos: [],
  shnouponVideosStatus: 'idle',
  shnouponVideosError: null,
  businessVideos: [],
  businessVideosStatus: 'idle',
  businessVideosError: null,
  brandVideos: {},
  brandVideosStatus: {},
  videoSearchResults: [],
  videoSearchBrands: [],
  videoSearchQuery: '',
  videoSearchStatus: 'idle',
  videoSearchError: null,

  aiRegistered: [],
  aiWebCards: [],
  aiSuggestions: [],
  aiAppliedFilters: null,
  aiTotal: 0,
  aiPage: 1,
  aiPages: 0,
  aiStatus: 'idle',
  aiError: null,
  aiFacets: [],
  aiWebStatus: 'idle',

  suggestTerms: [],
  suggestCategories: [],
  suggestBusinesses: [],
  suggestStatus: 'idle',
  suggestError: null,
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

export const fetchCategories = createAsyncThunk<ApiCategory[], void, { rejectValue: string }>(
  'catalogue/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetchCategoryTree()
      if (res.status === 'error') {
        return rejectWithValue(res.message ?? 'Unable to load categories.')
      }
      return res.data ?? []
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load categories.'))
    }
  },
)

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

/**
 * How many pages of the feed to walk at most.
 *
 * `customer/videos` caps `per_page` at 50 however much is asked for, and the
 * feed is ordered newest-first with external web cards heavily outnumbering
 * real listings. On staging the newest 50 records hold 2 listings while three
 * more sit on page 2, so a single page silently hides most of the catalogue.
 * Walking a few pages is the only lever the client has: the endpoint offers no
 * parameter that excludes web cards (`is_web_card`, `registered_only` and the
 * like are all ignored).
 */
const FEED_MAX_PAGES = 3

export const fetchVideos = createAsyncThunk<
  VideoFeedPage,
  VideoFeedParams | undefined,
  { rejectValue: string }
>('catalogue/fetchVideos', async (params, { rejectWithValue, signal }) => {
  try {
    const first = await fetchVideoFeed(params ?? {}, signal)
    if (first.status === 'error' || !first.data) {
      return rejectWithValue(first.message ?? 'Unable to load discoveries.')
    }

    const page = first.data
    const totalPages = Math.min(page.pages ?? 1, FEED_MAX_PAGES)
    if (totalPages <= 1) return page

    // Pages are walked in order and appended; an id already seen is skipped,
    // because a record can repeat across pages as the feed shifts.
    const items = [...page.items]
    const seen = new Set(items.map((item) => item.id))

    for (let next = (page.current_page ?? 1) + 1; next <= totalPages; next += 1) {
      const res = await fetchVideoFeed({ ...(params ?? {}), page: next }, signal)
      if (res.status === 'error' || !res.data) break
      for (const item of res.data.items) {
        if (seen.has(item.id)) continue
        seen.add(item.id)
        items.push(item)
      }
    }

    return { ...page, items }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load discoveries.'))
  }
})

/**
 * The feed behind a full-page browsing screen.
 *
 * Takes the same params as `fetchVideos` but writes to its own slot, so a
 * fifty-card Browse page cannot overwrite the homepage's twelve-card row.
 * Callers dispatch this on mount and abort it on unmount, because the params
 * differ per screen — there is no "already loaded" shortcut to take.
 */
export const fetchBrowseVideos = createAsyncThunk<
  VideoFeedPage,
  VideoFeedParams | undefined,
  { rejectValue: string }
>('catalogue/fetchBrowseVideos', async (params, { rejectWithValue, signal }) => {
  try {
    const res = await fetchVideoFeed(params ?? {}, signal)
    if (res.status === 'error' || !res.data) {
      return rejectWithValue(res.message ?? 'Unable to load listings.')
    }
    return res.data
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load listings.'))
  }
})

export const fetchVideoDetail = createAsyncThunk<VideoItem, number, { rejectValue: string }>(
  'catalogue/fetchVideoDetail',
  async (id, { rejectWithValue, signal }) => {
    try {
      const res = await fetchVideoById(id, signal)
      if (res.status === 'error' || !res.data) {
        return rejectWithValue(res.message ?? 'Listing not found.')
      }
      return res.data
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load this listing.'))
    }
  },
)

/**
 * How many feed items to pull for a category page. The API is not yet known to
 * filter by category, so a generous page is fetched and narrowed on the client;
 * once `category_id` is honoured server-side this can drop back to one page.
 */
const CATEGORY_FEED_PER_PAGE = 100

export interface CategoryVideosArg {
  categoryId: number
  childCategoryId?: number
  /** The chosen place, so the category is filtered the same way the home rows are. */
  location?: LocationQuery
}

export const fetchCategoryVideos = createAsyncThunk<
  VideoItem[],
  CategoryVideosArg,
  { rejectValue: string }
>(
  'catalogue/fetchCategoryVideos',
  async ({ categoryId, childCategoryId, location }, { rejectWithValue, signal }) => {
    try {
      const res = await fetchVideoFeed(
        {
          page: 1,
          per_page: CATEGORY_FEED_PER_PAGE,
          category_id: categoryId,
          ...(childCategoryId !== undefined ? { child_category_id: childCategoryId } : {}),
          ...(location ?? {}),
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

/**
 * How many listings to read for the businesses row. Businesses are gathered
 * from the listings themselves, so a wide page is needed to see more than the
 * handful of sellers a homepage-sized page would turn up.
 */
const BUSINESS_FEED_PER_PAGE = 100

/**
 * The listings the businesses row is built from.
 *
 * A wide slice of the general feed. Listings scoped to one brand come from
 * {@link fetchBrandVideos}, which asks the server to filter by `brand_id`.
 */
export const fetchBusinessFeed = createAsyncThunk<VideoItem[], void, { rejectValue: string }>(
  'catalogue/fetchBusinessFeed',
  async (_, { rejectWithValue, signal }) => {
    try {
      const res = await fetchVideoFeed({ page: 1, per_page: BUSINESS_FEED_PER_PAGE }, signal)
      if (res.status === 'error' || !res.data) {
        return rejectWithValue(res.message ?? 'Unable to load businesses.')
      }
      return res.data.items
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load businesses.'))
    }
  },
)

/**
 * Listings carrying a Shnoupon.
 *
 * Asks for a wide page because the row is filtered again on the client: the
 * server's `shnoupons_only` does not exclude external web cards, and a web card
 * must never appear among the offers (spec §10.7).
 */
export const fetchShnouponFeed = createAsyncThunk<
  VideoItem[],
  LocationQuery | undefined,
  { rejectValue: string }
>('catalogue/fetchShnouponFeed', async (params, { rejectWithValue, signal }) => {
  try {
    const res = await fetchVideoFeed(
      { page: 1, per_page: 50, shnoupons_only: 1, ...(params ?? {}) },
      signal,
    )
    if (res.status === 'error' || !res.data) {
      return rejectWithValue(res.message ?? 'Unable to load Shnoupons.')
    }
    return res.data.items
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load Shnoupons.'))
  }
})

/** The listings belonging to one brand (`customer/videos?brand_id=<id>`). */
export const fetchBrandVideos = createAsyncThunk<
  { brandId: string; items: VideoItem[] },
  string,
  { rejectValue: string }
>('catalogue/fetchBrandVideos', async (brandId, { rejectWithValue, signal }) => {
  const numericId = Number(brandId)
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return { brandId, items: [] }
  }
  try {
    const res = await fetchVideoFeed({ page: 1, per_page: 50, brand_id: numericId }, signal)
    if (res.status === 'error' || !res.data) {
      return rejectWithValue(res.message ?? 'Unable to load brand listings.')
    }
    return { brandId, items: res.data.items }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load brand listings.'))
  }
})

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

export interface AiSearchResult {
  query: string
  registered: VideoItem[]
  webCards: VideoItem[]
  suggestions: string[]
  appliedFilters: AiAppliedFilters | null
  facets: SearchFacet[]
  total: number
  page: number
  pages: number
}

/**
 * Ask Wyn search.
 *
 * The response envelope is flat — results are top level, not under `data` —
 * so there is no `data` to guard; an error is signalled by `status` instead.
 */
export const runAiSearch = createAsyncThunk<
  AiSearchResult,
  AiSearchPayload,
  { rejectValue: string }
>('catalogue/aiSearch', async (payload, { rejectWithValue, signal }) => {
  try {
    const res = await aiSearch(payload, signal)
    if (res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to search right now.')
    }
    return {
      query: res.query ?? payload.query,
      registered: res.registered_results ?? [],
      webCards: res.external_web_cards ?? [],
      suggestions: res.suggested_searches ?? [],
      appliedFilters: res.applied_filters ?? null,
      facets: res.facets ?? [],
      total: res.total ?? 0,
      page: res.page ?? payload.page ?? 1,
      pages: res.pages ?? 0,
    }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to search right now.'))
  }
})

/**
 * External web cards, fetched after the registered results are on screen.
 *
 * Deliberately never rejects with a message the user sees: the results they
 * came for have already rendered, so an error here should cost them nothing
 * more than the absence of a few extra cards.
 */
export const runAiWebSearch = createAsyncThunk<
  VideoItem[],
  { query: string; limit?: number },
  { rejectValue: string }
>('catalogue/aiWebSearch', async ({ query, limit }, { rejectWithValue, signal }) => {
  try {
    const res = await aiWebSearch(query, limit, signal)
    if (res.status === 'error') return rejectWithValue(res.message ?? 'No web results.')
    return res.external_web_cards ?? []
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'No web results.'))
  }
})

export interface SuggestionsArg {
  query: string
  limit?: number
}

/** Header type-ahead. Debounced and aborted by the caller. */
export const fetchSuggestions = createAsyncThunk<
  SearchSuggestionsData,
  SuggestionsArg,
  { rejectValue: string }
>('catalogue/fetchSuggestions', async ({ query, limit }, { rejectWithValue, signal }) => {
  try {
    const res = await fetchSearchSuggestions(query, limit, signal)
    if (res.status === 'error') {
      return rejectWithValue(res.message ?? 'Could not load suggestions.')
    }
    return {
      terms: res.data?.terms ?? [],
      categories: res.data?.categories ?? [],
      businesses: res.data?.businesses ?? [],
    }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Could not load suggestions.'))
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
    clearSuggestions(state) {
      state.suggestTerms = []
      state.suggestCategories = []
      state.suggestBusinesses = []
      state.suggestStatus = 'idle'
      state.suggestError = null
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
      .addCase(fetchBrowseVideos.pending, (state) => {
        state.browseVideosStatus = 'loading'
        state.browseVideosError = null
      })
      .addCase(fetchBrowseVideos.fulfilled, (state, action) => {
        state.browseVideosStatus = 'succeeded'
        state.browseVideosError = null
        state.browseVideos = action.payload.items
        state.browseVideosTotal = action.payload.total
      })
      .addCase(fetchBrowseVideos.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.browseVideosStatus = 'failed'
        state.browseVideosError = action.payload ?? 'Unable to load listings.'
        state.browseVideos = []
      })
      .addCase(fetchShnouponFeed.pending, (state) => {
        state.shnouponVideosStatus = 'loading'
        state.shnouponVideosError = null
      })
      .addCase(fetchShnouponFeed.fulfilled, (state, action) => {
        state.shnouponVideosStatus = 'succeeded'
        state.shnouponVideosError = null
        state.shnouponVideos = action.payload
      })
      .addCase(fetchShnouponFeed.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.shnouponVideosStatus = 'failed'
        state.shnouponVideosError = action.payload ?? 'Unable to load Shnoupons.'
        state.shnouponVideos = []
      })
      .addCase(fetchBusinessFeed.pending, (state) => {
        state.businessVideosStatus = 'loading'
        state.businessVideosError = null
      })
      .addCase(fetchBusinessFeed.fulfilled, (state, action) => {
        state.businessVideosStatus = 'succeeded'
        state.businessVideosError = null
        state.businessVideos = action.payload
      })
      .addCase(fetchBusinessFeed.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.businessVideosStatus = 'failed'
        state.businessVideosError = action.payload ?? 'Unable to load businesses.'
        state.businessVideos = []
      })
      .addCase(fetchBrandVideos.pending, (state, action) => {
        state.brandVideosStatus[action.meta.arg] = 'loading'
      })
      .addCase(fetchBrandVideos.fulfilled, (state, action) => {
        state.brandVideosStatus[action.payload.brandId] = 'succeeded'
        state.brandVideos[action.payload.brandId] = action.payload.items
      })
      .addCase(fetchBrandVideos.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.brandVideosStatus[action.meta.arg] = 'failed'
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

      .addCase(fetchSuggestions.pending, (state) => {
        state.suggestStatus = 'loading'
        state.suggestError = null
      })
      .addCase(fetchSuggestions.fulfilled, (state, action) => {
        state.suggestStatus = 'succeeded'
        state.suggestError = null
        state.suggestTerms = action.payload.terms
        state.suggestCategories = action.payload.categories
        state.suggestBusinesses = action.payload.businesses
      })
      .addCase(fetchSuggestions.rejected, (state, action) => {
        // An aborted look-ahead is the normal case while typing, not a failure.
        if (action.meta.aborted) return
        state.suggestStatus = 'failed'
        state.suggestError = action.payload ?? 'Could not load suggestions.'
        state.suggestTerms = []
        state.suggestCategories = []
        state.suggestBusinesses = []
      })

      .addCase(runAiSearch.pending, (state) => {
        state.aiStatus = 'loading'
        state.aiError = null
        // Cards from the previous query must not sit under the new one while
        // its own web request is still in flight.
        state.aiWebCards = []
        state.aiWebStatus = 'idle'
      })
      .addCase(runAiSearch.fulfilled, (state, action) => {
        state.aiStatus = 'succeeded'
        state.aiError = null
        state.videoSearchQuery = action.payload.query
        state.aiRegistered = action.payload.registered
        state.aiFacets = action.payload.facets
        // When the web half was deferred the response carries no cards; the
        // separate request fills them in, so an empty list is not written over
        // whatever it may have already delivered.
        if (action.payload.webCards.length > 0) state.aiWebCards = action.payload.webCards
        state.aiSuggestions = action.payload.suggestions
        state.aiAppliedFilters = action.payload.appliedFilters
        state.aiTotal = action.payload.total
        state.aiPage = action.payload.page
        state.aiPages = action.payload.pages
      })
      .addCase(runAiSearch.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.aiStatus = 'failed'
        state.aiError = action.payload ?? 'Unable to search right now.'
        state.aiRegistered = []
        state.aiWebCards = []
        state.aiFacets = []
        // Suggestions survive a failure: they are the only way forward.
      })

      .addCase(runAiWebSearch.pending, (state) => {
        state.aiWebStatus = 'loading'
      })
      .addCase(runAiWebSearch.fulfilled, (state, action) => {
        state.aiWebStatus = 'succeeded'
        state.aiWebCards = action.payload
      })
      .addCase(runAiWebSearch.rejected, (state, action) => {
        if (action.meta.aborted) return
        // No error surfaces: the registered results are already on screen and
        // the web cards are an extra, not the answer.
        state.aiWebStatus = 'failed'
      })
  },
})

export const { clearCategorySuggestions, clearSuggestions } = catalogueSlice.actions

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
export const selectBrowseVideos = (state: RootState) => state.catalogue.browseVideos
export const selectBrowseVideosStatus = (state: RootState) => state.catalogue.browseVideosStatus
export const selectBrowseVideosError = (state: RootState) => state.catalogue.browseVideosError
export const selectBrowseVideosTotal = (state: RootState) => state.catalogue.browseVideosTotal
export const selectShnouponVideos = (state: RootState) => state.catalogue.shnouponVideos
export const selectShnouponVideosStatus = (state: RootState) => state.catalogue.shnouponVideosStatus
export const selectShnouponVideosError = (state: RootState) => state.catalogue.shnouponVideosError
export const selectBusinessVideos = (state: RootState) => state.catalogue.businessVideos
export const selectBusinessVideosStatus = (state: RootState) => state.catalogue.businessVideosStatus
export const selectBusinessVideosError = (state: RootState) => state.catalogue.businessVideosError
export const selectBrandVideos = (brandId: string) => (state: RootState) =>
  state.catalogue.brandVideos[brandId] ?? []
export const selectBrandVideosStatus = (brandId: string) => (state: RootState) =>
  state.catalogue.brandVideosStatus[brandId] ?? 'idle'
export const selectCategoryVideos = (state: RootState) => state.catalogue.categoryVideos
export const selectCategoryVideosStatus = (state: RootState) => state.catalogue.categoryVideosStatus
export const selectCategoryVideosError = (state: RootState) => state.catalogue.categoryVideosError
export const selectVideoSearchResults = (state: RootState) => state.catalogue.videoSearchResults
export const selectVideoSearchBrands = (state: RootState) => state.catalogue.videoSearchBrands
export const selectVideoSearchQuery = (state: RootState) => state.catalogue.videoSearchQuery
export const selectVideoSearchStatus = (state: RootState) => state.catalogue.videoSearchStatus
export const selectVideoSearchError = (state: RootState) => state.catalogue.videoSearchError

export const selectSuggestTerms = (state: RootState) => state.catalogue.suggestTerms
export const selectSuggestCategories = (state: RootState) => state.catalogue.suggestCategories
export const selectSuggestBusinesses = (state: RootState) => state.catalogue.suggestBusinesses
export const selectSuggestStatus = (state: RootState) => state.catalogue.suggestStatus
export const selectSuggestError = (state: RootState) => state.catalogue.suggestError

export const selectAiRegistered = (state: RootState) => state.catalogue.aiRegistered
export const selectAiWebCards = (state: RootState) => state.catalogue.aiWebCards
export const selectAiSuggestions = (state: RootState) => state.catalogue.aiSuggestions
export const selectAiFacets = (state: RootState) => state.catalogue.aiFacets
export const selectAiWebStatus = (state: RootState) => state.catalogue.aiWebStatus
export const selectAiAppliedFilters = (state: RootState) => state.catalogue.aiAppliedFilters
export const selectAiTotal = (state: RootState) => state.catalogue.aiTotal
export const selectAiPages = (state: RootState) => state.catalogue.aiPages
export const selectAiStatus = (state: RootState) => state.catalogue.aiStatus
export const selectAiError = (state: RootState) => state.catalogue.aiError

export default catalogueSlice.reducer
