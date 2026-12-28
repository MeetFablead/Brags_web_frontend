import { getApiErrorMessage } from '@/api/client'
import {
  fetchPopularLocations,
  resolveLocation,
  type PopularLocation,
  type ResolvedLocation,
  type ResolveLocationParams,
} from '@/api/locations'
import type { RootState } from '@/store'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

interface LocationState {
  /** Active location scope chosen in the header/picker ("UK-Wide" default). */
  selectedLocation: string
  resolved: ResolvedLocation | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  /** True while the browser is being asked for coordinates. */
  locating: boolean

  /** CMS-managed towns and radius choices (`locations/popular`). */
  popular: PopularLocation[]
  radiusOptions: number[]
  radiusUnit: string
  /**
   * The radius the user picked, sent as `radius_miles` so results are limited
   * to stores that far from the chosen place. `null` until they choose one,
   * which lets the picker fall back to the design's default without that
   * default silently narrowing a search nobody asked to narrow.
   */
  radiusMiles: number | null
  popularStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
  popularError: string | null
}

const initialState: LocationState = {
  selectedLocation: 'UK-Wide',
  resolved: null,
  status: 'idle',
  error: null,
  locating: false,

  popular: [],
  // Falls back to the values the design specifies, so the picker is usable
  // before the request lands and if it fails (Feedback #5).
  radiusOptions: [5, 10, 25, 50],
  radiusUnit: 'miles',
  radiusMiles: null,
  popularStatus: 'idle',
  popularError: null,
}

/** Resolves a postcode, or a coordinate pair from the browser's geolocation. */
export const lookupLocation = createAsyncThunk<
  ResolvedLocation,
  ResolveLocationParams,
  { rejectValue: string }
>('location/lookup', async (params, { rejectWithValue, signal }) => {
  try {
    const res = await resolveLocation(params, signal)
    if (res.status === 'error' || !res.data) {
      // `location_not_found` deserves wording the user can act on; the
      // server's own text is passed through for anything else.
      if (res.code === 'location_not_found') {
        return rejectWithValue('We could not find that place. Check the spelling and try again.')
      }
      return rejectWithValue(res.message ?? 'Could not look up that location.')
    }
    return res.data
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Could not look up that location.'))
  }
})

export interface PopularLocationsResult {
  locations: PopularLocation[]
  radiusOptions: number[]
  unit: string
}

/** Loads the picker's towns and radius choices. */
export const loadPopularLocations = createAsyncThunk<
  PopularLocationsResult,
  void,
  { rejectValue: string }
>('location/loadPopular', async (_arg, { rejectWithValue, signal }) => {
  try {
    const res = await fetchPopularLocations(signal)
    if (res.status === 'error' || !res.data) {
      return rejectWithValue(res.message ?? 'Could not load locations.')
    }
    return {
      // A town without a name cannot be rendered or chosen.
      locations: (res.data.locations ?? []).filter((item) => item.name?.trim()),
      // An empty or malformed list would leave the user with no radius at
      // all, so the defaults are kept in that case.
      radiusOptions:
        Array.isArray(res.data.radius_options) && res.data.radius_options.length > 0
          ? res.data.radius_options.filter((n) => Number.isFinite(n) && n > 0)
          : [5, 10, 25, 50],
      unit: res.data.unit?.trim() || 'miles',
    }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Could not load locations.'))
  }
})

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setSelectedLocation(state, action: { payload: string }) {
      state.selectedLocation = action.payload.trim() || 'UK-Wide'
    },
    clearLocationError(state) {
      state.error = null
      if (state.status === 'failed') state.status = 'idle'
    },
    clearResolvedLocation(state) {
      state.resolved = null
      state.status = 'idle'
      state.error = null
    },
    /** The radius to search around the chosen place. */
    setSearchRadius(state, action: { payload: number | null }) {
      state.radiusMiles = action.payload
    },
    /** Set while the browser permission prompt is open. */
    setLocating(state, action: { payload: boolean }) {
      state.locating = action.payload
      if (action.payload) state.error = null
    },
    /** The browser refused or failed to supply coordinates. */
    geolocationFailed(state, action: { payload: string }) {
      state.locating = false
      state.status = 'failed'
      state.error = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(lookupLocation.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(lookupLocation.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.locating = false
        state.resolved = action.payload
      })
      .addCase(lookupLocation.rejected, (state, action) => {
        state.locating = false
        if (action.meta.aborted) return
        state.status = 'failed'
        state.error = action.payload ?? 'Could not look up that location.'
        state.resolved = null
      })

      .addCase(loadPopularLocations.pending, (state) => {
        state.popularStatus = 'loading'
        state.popularError = null
      })
      .addCase(loadPopularLocations.fulfilled, (state, action) => {
        state.popularStatus = 'succeeded'
        state.popularError = null
        state.popular = action.payload.locations
        state.radiusOptions = action.payload.radiusOptions
        state.radiusUnit = action.payload.unit
        // A radius the server no longer offers would be sent on every search
        // with no way to see or clear it in the picker.
        if (state.radiusMiles !== null && !action.payload.radiusOptions.includes(state.radiusMiles))
          state.radiusMiles = null
      })
      .addCase(loadPopularLocations.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.popularStatus = 'failed'
        state.popularError = action.payload ?? 'Could not load locations.'
        // The radius defaults are left in place: losing the towns is
        // recoverable, losing every radius choice is not.
      })
  },
})

export const {
  setSelectedLocation,
  clearLocationError,
  clearResolvedLocation,
  setSearchRadius,
  setLocating,
  geolocationFailed,
} = locationSlice.actions

export const selectSelectedLocation = (state: RootState) => state.location.selectedLocation

/** Broad scopes ("UK-Wide", "Worldwide") label the section "Explore Businesses". */
export function isBroadLocation(location: string): boolean {
  const normalized = location.trim().toLowerCase()
  return normalized === 'uk-wide' || normalized === 'worldwide'
}

export const selectResolvedLocation = (state: RootState) => state.location.resolved
export const selectLocationStatus = (state: RootState) => state.location.status
export const selectLocationError = (state: RootState) => state.location.error
export const selectLocating = (state: RootState) => state.location.locating

export const selectPopularLocations = (state: RootState) => state.location.popular
export const selectRadiusOptions = (state: RootState) => state.location.radiusOptions
export const selectRadiusUnit = (state: RootState) => state.location.radiusUnit
export const selectSearchRadius = (state: RootState) => state.location.radiusMiles
export const selectPopularStatus = (state: RootState) => state.location.popularStatus
export const selectPopularError = (state: RootState) => state.location.popularError

export default locationSlice.reducer
