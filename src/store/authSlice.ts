import {
  forgotPassword,
  deleteCustomerAccount,
  loginCustomer,
  loginWithAppleApi,
  loginWithGoogleApi,
  logoutCustomer,
  registerCustomer,
  requestMagicLinkApi,
  verifyMagicLinkApi,
  type AppleAuthPayload,
  type ForgotPasswordPayload,
  type GoogleAuthPayload,
  type LoginCustomerPayload,
  type MagicLinkRequestPayload,
  type MagicLinkVerifyPayload,
  type RegisterCustomerPayload,
} from '@/api/auth'
import { apiClient, getApiErrorMessage } from '@/api/client'
import { decodeJwtPayload } from '@/lib/jwt'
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
  debugToken: string | null
  debugMagicLink: string | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
}

const initialState: AuthState = {
  user: null,
  token: null,
  pendingEmail: null,
  debugToken: null,
  debugMagicLink: null,
  status: 'idle',
  error: null,
}

export const loginWithPassword = createAsyncThunk<
  AuthResponse,
  LoginCustomerPayload,
  { rejectValue: string }
>('auth/loginWithPassword', async (credentials, { rejectWithValue }) => {
  try {
    const res = await loginCustomer(credentials)
    if (res.success === false) {
      return rejectWithValue(res.message ?? 'Invalid email or password.')
    }

    const rawUser = res.user ?? res.data?.user
    const token = res.token ?? res.access_token ?? res.data?.token ?? res.data?.access_token ?? ''
    const user: AuthUser = {
      name: rawUser?.full_name ?? rawUser?.name ?? credentials.email.split('@')[0],
      email: rawUser?.email ?? credentials.email,
    }

    return { user, token }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to sign in.'))
  }
})

export const registerAccount = createAsyncThunk<
  { user: AuthUser | null; token: string | null; email: string },
  RegisterCustomerPayload,
  { rejectValue: string }
>('auth/registerAccount', async (payload, { rejectWithValue }) => {
  try {
    const res = await registerCustomer(payload)
    if (res.success === false) {
      return rejectWithValue(res.message ?? 'Unable to create account.')
    }

    const rawUser = res.user ?? res.data?.user
    const token = res.token ?? res.access_token ?? res.data?.token ?? res.data?.access_token ?? null
    const user: AuthUser | null = rawUser
      ? {
          name: rawUser.full_name ?? rawUser.name ?? payload.full_name,
          email: rawUser.email ?? payload.email,
        }
      : token
        ? { name: payload.full_name, email: payload.email }
        : null

    return { user, token, email: payload.email }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to create account.'))
  }
})

export const requestPasswordReset = createAsyncThunk<
  { email: string; message: string },
  ForgotPasswordPayload,
  { rejectValue: string }
>('auth/requestPasswordReset', async (payload, { rejectWithValue }) => {
  try {
    const res = await forgotPassword(payload)
    if (res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to send the reset link.')
    }
    return {
      email: payload.email,
      message: res.message ?? 'Password reset link has been sent to your email.',
    }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to send the reset link.'))
  }
})

export const logoutAccount = createAsyncThunk<void, void>('auth/logoutAccount', async () => {
  try {
    await logoutCustomer()
  } catch {
    // Always clear local session even if the server token is already expired.
  }
})

export const requestMagicLink = createAsyncThunk<
  { email: string; debugToken: string | null; debugMagicLink: string | null },
  MagicLinkRequestPayload,
  { rejectValue: string }
>('auth/requestMagicLink', async (payload, { rejectWithValue }) => {
  try {
    const res = (await requestMagicLinkApi(payload)) as {
      success?: boolean
      message?: string
      data?: { debug_token?: string; debug_magic_link?: string }
    }
    if (res.success === false) {
      return rejectWithValue(res.message ?? 'Unable to send magic link.')
    }
    return {
      email: payload.email,
      debugToken: res.data?.debug_token ?? null,
      debugMagicLink: res.data?.debug_magic_link ?? null,
    }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to send magic link.'))
  }
})

export const verifyMagicLink = createAsyncThunk<
  AuthResponse,
  MagicLinkVerifyPayload,
  { rejectValue: string }
>('auth/verifyMagicLink', async (payload, { rejectWithValue }) => {
  try {
    const res = await verifyMagicLinkApi(payload)
    if (res.success === false) {
      return rejectWithValue(res.message ?? 'Verification failed.')
    }
    const rawUser = res.user ?? res.data?.user
    const token = res.token ?? res.access_token ?? res.data?.token ?? res.data?.access_token ?? ''
    const user: AuthUser = {
      name: rawUser?.full_name ?? rawUser?.name ?? payload.email?.split('@')[0] ?? 'User',
      email: rawUser?.email ?? payload.email ?? '',
    }
    return { user, token }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Verification failed.'))
  }
})

export const loginWithGoogle = createAsyncThunk<
  AuthResponse,
  GoogleAuthPayload,
  { rejectValue: string }
>('auth/loginWithGoogle', async (payload, { rejectWithValue }) => {
  try {
    const res = await loginWithGoogleApi(payload)
    if (res.success === false) {
      return rejectWithValue(res.message ?? 'Google sign-in failed.')
    }

    const rawUser = res.user ?? res.data?.user
    const token = res.token ?? res.access_token ?? res.data?.token ?? res.data?.access_token ?? ''

    // The Google response does not always carry the account's details back.
    // The ID token just issued to this browser holds the same claims, so it
    // fills the gaps rather than leaving the account screen without an email.
    const claims = 'id_token' in payload ? decodeJwtPayload(payload.id_token) : null
    const claimString = (key: string) =>
      typeof claims?.[key] === 'string' ? (claims[key] as string) : undefined

    const user: AuthUser = {
      name: rawUser?.full_name ?? rawUser?.name ?? claimString('name') ?? 'Google User',
      email: rawUser?.email ?? claimString('email') ?? '',
    }
    return { user, token }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Google sign-in failed.'))
  }
})

export const loginWithApple = createAsyncThunk<
  AuthResponse,
  AppleAuthPayload,
  { rejectValue: string }
>('auth/loginWithApple', async (payload, { rejectWithValue }) => {
  try {
    const res = await loginWithAppleApi(payload)
    if (res.success === false || res.status === 'error') {
      return rejectWithValue(res.message ?? 'Apple sign-in failed.')
    }

    const rawUser = res.user ?? res.data?.user
    const token = res.token ?? res.access_token ?? res.data?.token ?? res.data?.access_token ?? ''
    const claims = payload.id_token ? decodeJwtPayload(payload.id_token) : null
    const claimEmail = typeof claims?.email === 'string' ? claims.email : undefined

    const email = rawUser?.email ?? res.data?.email ?? claimEmail ?? ''
    const dataName = [res.data?.first_name, res.data?.last_name].filter(Boolean).join(' ').trim()
    const name =
      rawUser?.full_name ??
      rawUser?.name ??
      res.data?.display_name ??
      (dataName || payload.full_name) ??
      (email ? email.split('@')[0] : 'Apple User')

    return { user: { name, email }, token }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Apple sign-in failed.'))
  }
})

export const deleteAccount = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/deleteAccount',
  async (_, { rejectWithValue }) => {
    try {
      const res = await deleteCustomerAccount()
      if (res.success === false) {
        return rejectWithValue(res.message ?? 'Unable to delete account.')
      }
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to delete account.'))
    }
  },
)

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
        if (action.payload.token && action.payload.user) {
          state.user = action.payload.user
          state.token = action.payload.token
          state.pendingEmail = null
        } else {
          state.pendingEmail = action.payload.email
        }
      })
      .addCase(registerAccount.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to create account.'
      })
      .addCase(requestPasswordReset.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(requestPasswordReset.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.pendingEmail = action.payload.email
      })
      .addCase(requestPasswordReset.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to send the reset link.'
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload
      })
      .addCase(logoutAccount.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(logoutAccount.fulfilled, (state) => {
        state.user = null
        state.token = null
        state.pendingEmail = null
        state.status = 'idle'
        state.error = null
      })
      .addCase(deleteAccount.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(deleteAccount.fulfilled, (state) => {
        state.user = null
        state.token = null
        state.pendingEmail = null
        state.status = 'idle'
        state.error = null
      })
      .addCase(deleteAccount.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to delete account.'
      })
      .addCase(requestMagicLink.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(requestMagicLink.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.pendingEmail = action.payload.email
        state.debugToken = action.payload.debugToken
        state.debugMagicLink = action.payload.debugMagicLink
      })
      .addCase(requestMagicLink.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to send magic link.'
      })
      .addCase(verifyMagicLink.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(verifyMagicLink.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.pendingEmail = null
        state.debugToken = null
        state.debugMagicLink = null
      })
      .addCase(verifyMagicLink.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Verification failed.'
      })
      .addCase(loginWithGoogle.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginWithGoogle.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.pendingEmail = null
        state.debugToken = null
        state.debugMagicLink = null
      })
      .addCase(loginWithGoogle.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Google sign-in failed.'
      })
      .addCase(loginWithApple.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginWithApple.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.pendingEmail = null
        state.debugToken = null
        state.debugMagicLink = null
      })
      .addCase(loginWithApple.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Apple sign-in failed.'
      })
  },
})

export const { startVerification, signIn, updateUser, clearAuthError, signOut } = authSlice.actions

export const selectAuthUser = (state: RootState) => state.auth.user
export const selectAuthToken = (state: RootState) => state.auth.token
export const selectIsAuthenticated = (state: RootState) => state.auth.user !== null
export const selectPendingEmail = (state: RootState) => state.auth.pendingEmail
export const selectDebugToken = (state: RootState) => state.auth.debugToken
export const selectDebugMagicLink = (state: RootState) => state.auth.debugMagicLink
export const selectAuthStatus = (state: RootState) => state.auth.status
export const selectAuthError = (state: RootState) => state.auth.error

export default authSlice.reducer
