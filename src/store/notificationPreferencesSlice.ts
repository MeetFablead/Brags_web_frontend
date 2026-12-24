import { getApiErrorMessage } from '@/api/client'
import {
  DEFAULT_PREFERENCES,
  fetchNotificationPreferences,
  normalisePreferences,
  saveNotificationPreferences,
  type NotificationPreferences,
  type PreferenceKey,
} from '@/api/notificationPreferences'
import type { RootState } from '@/store'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

interface NotificationPreferencesState {
  preferences: NotificationPreferences
  /** True once the server has answered, so defaults are never saved back. */
  loaded: boolean
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  saveStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
  saveError: string | null
  /** The toggle currently in flight, for a per-row busy state. */
  savingKey: PreferenceKey | null
  /** The server's confirmation, shown briefly after a successful save. */
  savedMessage: string | null
}

const initialState: NotificationPreferencesState = {
  preferences: DEFAULT_PREFERENCES,
  loaded: false,
  status: 'idle',
  error: null,
  saveStatus: 'idle',
  saveError: null,
  savingKey: null,
  savedMessage: null,
}

/** Loads the signed-in customer's notification preferences. */
export const loadNotificationPreferences = createAsyncThunk<
  NotificationPreferences,
  void,
  { rejectValue: string }
>('notificationPreferences/load', async (_, { rejectWithValue, signal }) => {
  try {
    const response = await fetchNotificationPreferences(signal)
    if (response.status === 'error' || !response.data) {
      return rejectWithValue(response.message ?? 'Could not load your notification settings.')
    }
    return normalisePreferences(response.data)
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, 'Could not load your notification settings.'),
    )
  }
})

interface ToggleArg {
  key: PreferenceKey
  value: boolean
}

/**
 * Flips one preference and persists the whole set.
 *
 * The reducer applies the change optimistically so the switch moves at once;
 * `rejected` puts it back, because a toggle that silently fails is worse than
 * one that visibly refuses.
 */
interface ToggleResult {
  preferences: NotificationPreferences
  message: string | null
}

export const toggleNotificationPreference = createAsyncThunk<
  ToggleResult,
  ToggleArg,
  { state: RootState; rejectValue: string }
>(
  'notificationPreferences/toggle',
  async ({ key, value }, { getState, rejectWithValue, signal }) => {
    const next: NotificationPreferences = {
      ...getState().notificationPreferences.preferences,
      [key]: value,
    }

    try {
      const response = await saveNotificationPreferences(next, signal)
      if (response.status === 'error') {
        return rejectWithValue(response.message ?? 'Could not save that change.')
      }
      // The write echoes the saved state, which is what we store — the server
      // is the authority, not the optimistic value.
      return {
        preferences: response.data ? normalisePreferences(response.data) : next,
        message: response.message ?? null,
      }
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Could not save that change.'))
    }
  },
)

const notificationPreferencesSlice = createSlice({
  name: 'notificationPreferences',
  initialState,
  reducers: {
    clearPreferencesError(state) {
      state.error = null
      if (state.status === 'failed') state.status = 'idle'
    },
    clearPreferencesSaveError(state) {
      state.saveError = null
      if (state.saveStatus === 'failed') state.saveStatus = 'idle'
    },
    clearPreferencesSavedMessage(state) {
      state.savedMessage = null
    },
    /** Clears settings at sign-out so the next account does not see them. */
    resetNotificationPreferences() {
      return initialState
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadNotificationPreferences.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadNotificationPreferences.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.loaded = true
        state.preferences = action.payload
      })
      .addCase(loadNotificationPreferences.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.status = 'failed'
        state.error = action.payload ?? 'Could not load your notification settings.'
      })

      .addCase(toggleNotificationPreference.pending, (state, action) => {
        state.saveStatus = 'loading'
        state.saveError = null
        state.savingKey = action.meta.arg.key
        state.savedMessage = null
        // Optimistic: the switch moves now, and is reverted below if it fails.
        state.preferences[action.meta.arg.key] = action.meta.arg.value
      })
      .addCase(toggleNotificationPreference.fulfilled, (state, action) => {
        state.saveStatus = 'succeeded'
        state.saveError = null
        state.savingKey = null
        state.preferences = action.payload.preferences
        state.savedMessage = action.payload.message ?? 'Notification settings saved.'
      })
      .addCase(toggleNotificationPreference.rejected, (state, action) => {
        state.savingKey = null
        if (action.meta.aborted) return
        state.saveStatus = 'failed'
        state.saveError = action.payload ?? 'Could not save that change.'
        // Undo the optimistic flip.
        state.preferences[action.meta.arg.key] = !action.meta.arg.value
      })
  },
})

export const {
  clearPreferencesError,
  clearPreferencesSaveError,
  clearPreferencesSavedMessage,
  resetNotificationPreferences,
} = notificationPreferencesSlice.actions

export const selectNotificationPreferences = (state: RootState) =>
  state.notificationPreferences.preferences
export const selectPreferencesLoaded = (state: RootState) =>
  state.notificationPreferences.loaded
export const selectPreferencesStatus = (state: RootState) =>
  state.notificationPreferences.status
export const selectPreferencesError = (state: RootState) =>
  state.notificationPreferences.error
export const selectPreferencesSaveError = (state: RootState) =>
  state.notificationPreferences.saveError
export const selectPreferencesSavingKey = (state: RootState) =>
  state.notificationPreferences.savingKey
export const selectPreferencesSavedMessage = (state: RootState) =>
  state.notificationPreferences.savedMessage

export default notificationPreferencesSlice.reducer
