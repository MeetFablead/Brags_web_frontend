import { getApiErrorMessage } from '@/api/client'
import { fetchLegalDocument, type LegalDocument, type LegalSlug } from '@/api/legal'
import type { RootState } from '@/store'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

interface LegalState {
  /** Cached per slug: these documents change rarely and are read repeatedly. */
  documents: Partial<Record<LegalSlug, LegalDocument>>
  /** The slug the current status and error belong to. */
  activeSlug: LegalSlug | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
}

const initialState: LegalState = {
  documents: {},
  activeSlug: null,
  status: 'idle',
  error: null,
}

/** Loads one legal document. */
export const loadLegalDocument = createAsyncThunk<
  LegalDocument,
  LegalSlug,
  { rejectValue: string }
>('legal/loadDocument', async (slug, { rejectWithValue, signal }) => {
  try {
    const res = await fetchLegalDocument(slug, signal)
    if (res.status === 'error' || !res.data) {
      return rejectWithValue(res.message ?? 'Could not load this document.')
    }
    return res.data
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Could not load this document.'))
  }
})

const legalSlice = createSlice({
  name: 'legal',
  initialState,
  reducers: {
    clearLegalError(state) {
      state.error = null
      if (state.status === 'failed') state.status = 'idle'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadLegalDocument.pending, (state, action) => {
        state.status = 'loading'
        state.error = null
        state.activeSlug = action.meta.arg
      })
      .addCase(loadLegalDocument.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.documents[action.meta.arg] = action.payload
      })
      .addCase(loadLegalDocument.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.status = 'failed'
        state.error = action.payload ?? 'Could not load this document.'
      })
  },
})

export const { clearLegalError } = legalSlice.actions

export const selectLegalDocument = (slug: LegalSlug) => (state: RootState) =>
  state.legal.documents[slug]
export const selectLegalStatus = (state: RootState) => state.legal.status
export const selectLegalError = (state: RootState) => state.legal.error
export const selectLegalActiveSlug = (state: RootState) => state.legal.activeSlug

export default legalSlice.reducer
