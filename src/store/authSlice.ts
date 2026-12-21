import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface AuthUser {
  name: string
  email: string
}

interface AuthState {
  /** UI-only session. No tokens, no API — the brief's auth lands later. */
  user: AuthUser | null
  /** The email a magic link or OTP was last sent to. */
  pendingEmail: string | null
}

const initialState: AuthState = { user: null, pendingEmail: null }

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    startVerification(state, action: PayloadAction<string>) {
      state.pendingEmail = action.payload
    },
    signIn(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload
      state.pendingEmail = null
    },
    signOut(state) {
      state.user = null
      state.pendingEmail = null
    },
  },
})

export const { startVerification, signIn, signOut } = authSlice.actions
export default authSlice.reducer
