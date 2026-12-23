import { getApiErrorMessage } from '@/api/client'
import {
  createSupportCase,
  getSupportCase,
  listCustomerFaqs,
  listSupportCases,
  type FaqItem,
  type SupportCase,
} from '@/api/support'
import type { RootState } from '@/store'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

interface SupportState {
  faqs: FaqItem[]
  faqsStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
  cases: SupportCase[]
  selectedCase: SupportCase | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  submitting: boolean
  error: string | null
}

const initialState: SupportState = {
  faqs: [],
  faqsStatus: 'idle',
  cases: [],
  selectedCase: null,
  status: 'idle',
  submitting: false,
  error: null,
}

export const fetchFaqs = createAsyncThunk<FaqItem[], void, { rejectValue: string }>(
  'support/fetchFaqs',
  async (_, { rejectWithValue }) => {
    try {
      const res = await listCustomerFaqs()
      if (res.success === false || res.status === false || res.status === 'error') {
        return rejectWithValue(res.message ?? 'Unable to load FAQs.')
      }
      return res.data ?? []
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load FAQs.'))
    }
  },
)

export const fetchSupportCases = createAsyncThunk<SupportCase[], void, { rejectValue: string }>(
  'support/fetchCases',
  async (_, { rejectWithValue }) => {
    try {
      const res = await listSupportCases()
      if (res.success === false || res.status === 'error') {
        return rejectWithValue(res.message ?? 'Unable to load support cases.')
      }
      return res.data ?? res.cases ?? []
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load support cases.'))
    }
  },
)

export const fetchSupportCaseById = createAsyncThunk<
  SupportCase,
  string,
  { rejectValue: string }
>('support/fetchCaseById', async (id, { rejectWithValue }) => {
  try {
    const res = await getSupportCase(id)
    if (res.success === false || res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to load support case.')
    }
    const item = res.data ?? res.case
    if (!item) return rejectWithValue('Support case not found.')
    return item
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load support case.'))
  }
})

export const submitSupportCase = createAsyncThunk<
  SupportCase | null,
  FormData,
  { rejectValue: string }
>('support/submitCase', async (formData, { rejectWithValue }) => {
  try {
    const res = await createSupportCase(formData)
    if (res.success === false || res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to submit support case.')
    }
    return res.data ?? res.case ?? null
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to submit support case.'))
  }
})

const supportSlice = createSlice({
  name: 'support',
  initialState,
  reducers: {
    clearSupportError(state) {
      state.error = null
    },
    clearSelectedCase(state) {
      state.selectedCase = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFaqs.pending, (state) => {
        state.faqsStatus = 'loading'
        state.error = null
      })
      .addCase(fetchFaqs.fulfilled, (state, action) => {
        state.faqsStatus = 'succeeded'
        state.faqs = action.payload
      })
      .addCase(fetchFaqs.rejected, (state, action) => {
        state.faqsStatus = 'failed'
        state.error = action.payload ?? 'Unable to load FAQs.'
      })
      .addCase(fetchSupportCases.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchSupportCases.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.cases = action.payload
      })
      .addCase(fetchSupportCases.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Unable to load support cases.'
      })
      .addCase(fetchSupportCaseById.fulfilled, (state, action) => {
        state.selectedCase = action.payload
      })
      .addCase(submitSupportCase.pending, (state) => {
        state.submitting = true
        state.error = null
      })
      .addCase(submitSupportCase.fulfilled, (state, action) => {
        state.submitting = false
        if (action.payload) {
          state.cases = [action.payload, ...state.cases]
        }
      })
      .addCase(submitSupportCase.rejected, (state, action) => {
        state.submitting = false
        state.error = action.payload ?? 'Unable to submit support case.'
      })
  },
})

export const { clearSupportError, clearSelectedCase } = supportSlice.actions

export const selectFaqs = (state: RootState) => state.support.faqs
export const selectFaqsStatus = (state: RootState) => state.support.faqsStatus
export const selectSupportCases = (state: RootState) => state.support.cases
export const selectSelectedSupportCase = (state: RootState) => state.support.selectedCase
export const selectSupportStatus = (state: RootState) => state.support.status
export const selectSupportSubmitting = (state: RootState) => state.support.submitting
export const selectSupportError = (state: RootState) => state.support.error

export default supportSlice.reducer
