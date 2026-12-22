import { getApiErrorMessage } from '@/api/client'
import {
  getCustomerProfile,
  updateCustomerProfileJson,
  updateCustomerProfileMultipart,
  type CustomerProfile,
  type ProfileApiResponse,
  type UpdateProfileJsonPayload,
} from '@/api/profile'
import type { RootState } from '@/store'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

interface ProfileState {
  profile: CustomerProfile | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  saving: boolean
  error: string | null
}

const initialState: ProfileState = {
  profile: null,
  status: 'idle',
  saving: false,
  error: null,
}

function extractProfile(res: ProfileApiResponse): CustomerProfile | null {
  return res.data ?? res.user ?? null
}

export const fetchProfile = createAsyncThunk<CustomerProfile, void, { rejectValue: string }>(
  'profile/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const res = await getCustomerProfile()
      if (res.success === false || res.status === 'error') {
        return rejectWithValue(res.message ?? 'Unable to load profile.')
      }
      return extractProfile(res) ?? {}
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load profile.'))
    }
  },
)

export const saveProfileJson = createAsyncThunk<
  CustomerProfile,
  UpdateProfileJsonPayload,
  { rejectValue: string }
>('profile/saveProfileJson', async (payload, { rejectWithValue }) => {
  try {
    const res = await updateCustomerProfileJson(payload)
    if (res.success === false || res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to update profile.')
    }
    return extractProfile(res) ?? payload
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to update profile.'))
  }
})

export const saveProfileAvatar = createAsyncThunk<
  CustomerProfile,
  FormData,
  { rejectValue: string }
>('profile/saveProfileAvatar', async (formData, { rejectWithValue }) => {
  try {
    const res = await updateCustomerProfileMultipart(formData)
    if (res.success === false || res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to upload avatar.')
    }
    return extractProfile(res) ?? {}
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to upload avatar.'))
  }
})

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    clearProfileError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.profile = action.payload
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to load profile.'
      })
      .addCase(saveProfileJson.pending, (state) => {
        state.saving = true
        state.error = null
      })
      .addCase(saveProfileJson.fulfilled, (state, action) => {
        state.saving = false
        state.profile = { ...state.profile, ...action.payload }
      })
      .addCase(saveProfileJson.rejected, (state, action) => {
        state.saving = false
        state.error = action.payload ?? 'Unable to update profile.'
      })
      .addCase(saveProfileAvatar.pending, (state) => {
        state.saving = true
        state.error = null
      })
      .addCase(saveProfileAvatar.fulfilled, (state, action) => {
        state.saving = false
        state.profile = { ...state.profile, ...action.payload }
      })
      .addCase(saveProfileAvatar.rejected, (state, action) => {
        state.saving = false
        state.error = action.payload ?? 'Unable to upload avatar.'
      })
  },
})

export const { clearProfileError } = profileSlice.actions

export const selectProfile = (state: RootState) => state.profile.profile
export const selectProfileStatus = (state: RootState) => state.profile.status
export const selectProfileSaving = (state: RootState) => state.profile.saving
export const selectProfileError = (state: RootState) => state.profile.error

export default profileSlice.reducer
