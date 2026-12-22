import { apiClient, getApiErrorMessage } from '@/api/client'
import type { RootState } from '@/store'
import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface AuthUser {
  name: string
  email: string
}

export interface AuthResponse {
  user: AuthUser
  token: string
}

interface AuthState {
  user: AuthUser | null
  token: string | null
  /** The email a magic link or OTP was last sent to. */
  pendingEmail: string | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
}

const initialState: AuthState = {
  user: null,
  token: null,
  pendingEmail: null,
  status: 'idle',
  error: null,
}

export const loginWithPassword = createAsyncThunk<
  AuthResponse,
  { email: string; password: string },
  { rejectValue: string }
>('auth/loginWithPassword', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials)
    return data
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to sign in.'))
  }
})

export const registerAccount = createAsyncThunk<
  AuthResponse,
  { name: string; email: string; password: string },
  { rejectValue: string }
>('auth/registerAccount', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', payload)
    return data
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to create account.'))
  }
})

export const fetchCurrentUser = createAsyncThunk<AuthUser, void, { rejectValue: string }>(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get<AuthUser>('/auth/me')
      return data
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load profile.'))
    }
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    startVerification(state, action: PayloadAction<string>) {
      state.pendingEmail = action.payload
    },
    signIn(state, action: PayloadAction<AuthUser & { token?: string }>) {
      state.user = { name: action.payload.name, email: action.payload.email }
      state.token = action.payload.token ?? state.token
      state.pendingEmail = null
      state.status = 'succeeded'
      state.error = null
    },
    updateUser(state, action: PayloadAction<Partial<AuthUser>>) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
      }
    },
    clearAuthError(state) {
      state.error = null
    },
    signOut(state) {
      state.user = null
      state.token = null
      state.pendingEmail = null
      state.status = 'idle'
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginWithPassword.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginWithPassword.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.pendingEmail = null
      })
      .addCase(loginWithPassword.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to sign in.'
      })
      .addCase(registerAccount.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(registerAccount.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.pendingEmail = null
      })
      .addCase(registerAccount.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to create account.'
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload
      })
  },
})

export const { startVerification, signIn, updateUser, clearAuthError, signOut } = authSlice.actions

export const selectAuthUser = (state: RootState) => state.auth.user
export const selectAuthToken = (state: RootState) => state.auth.token
export const selectIsAuthenticated = (state: RootState) => state.auth.user !== null
export const selectPendingEmail = (state: RootState) => state.auth.pendingEmail
export const selectAuthStatus = (state: RootState) => state.auth.status
export const selectAuthError = (state: RootState) => state.auth.error

export default authSlice.reducer
