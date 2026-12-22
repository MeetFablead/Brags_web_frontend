import { changePassword, type ChangePasswordPayload } from '@/api/account'
import { getApiErrorMessage } from '@/api/client'
import type { RootState } from '@/store'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

interface AccountState {
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  /** Confirmation copy returned by the last successful password change. */
  message: string | null
}

const initialState: AccountState = {
  status: 'idle',
  error: null,
  message: null,
}

export const changeAccountPassword = createAsyncThunk<
  string,
  ChangePasswordPayload,
  { rejectValue: string }
>('account/changePassword', async (payload, { rejectWithValue }) => {
  try {
    const res = await changePassword(payload)
    if (res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to change password.')
    }
    return res.message ?? 'Password changed successfully.'
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to change password.'))
  }
})

const accountSlice = createSlice({
  name: 'account',
  initialState,
  reducers: {
    resetAccountState(state) {
      state.status = 'idle'
      state.error = null
      state.message = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(changeAccountPassword.pending, (state) => {
        state.status = 'loading'
        state.error = null
        state.message = null
      })
      .addCase(changeAccountPassword.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.message = action.payload
      })
      .addCase(changeAccountPassword.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to change password.'
        state.message = null
      })
  },
})

export const { resetAccountState } = accountSlice.actions

export const selectAccountStatus = (state: RootState) => state.account.status
export const selectAccountError = (state: RootState) => state.account.error
export const selectAccountMessage = (state: RootState) => state.account.message

export default accountSlice.reducer
