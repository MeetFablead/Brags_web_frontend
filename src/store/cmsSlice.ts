import { getApiErrorMessage } from '@/api/client'
import {
  getHomepageContent,
  getSiteConfig,
  subscribeNewsletterApi,
  type HomepageContent,
  type SiteConfig,
} from '@/api/cms'
import type { RootState } from '@/store'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

interface CmsState {
  siteConfig: SiteConfig | null
  homepage: HomepageContent | null
  siteStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
  homepageStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
  newsletterStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
  newsletterError: string | null
}

const initialState: CmsState = {
  siteConfig: null,
  homepage: null,
  siteStatus: 'idle',
  homepageStatus: 'idle',
  newsletterStatus: 'idle',
  newsletterError: null,
}

export const fetchSiteConfig = createAsyncThunk<SiteConfig, void, { rejectValue: string }>(
  'cms/fetchSiteConfig',
  async (_, { rejectWithValue }) => {
    try {
      const res = await getSiteConfig()
      if (res.success === false || res.status === false || res.status === 'error') {
        return rejectWithValue(res.message ?? 'Unable to load site configuration.')
      }
      return res.data ?? {}
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load site configuration.'))
    }
  },
)

export const fetchHomepageContent = createAsyncThunk<
  HomepageContent,
  void,
  { rejectValue: string }
>('cms/fetchHomepageContent', async (_, { rejectWithValue }) => {
  try {
    const res = await getHomepageContent()
    if (res.success === false || res.status === false || res.status === 'error') {
      return rejectWithValue(res.message ?? 'Unable to load homepage content.')
    }
    return res.data ?? {}
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load homepage content.'))
  }
})

export const subscribeNewsletter = createAsyncThunk<void, string, { rejectValue: string }>(
  'cms/subscribeNewsletter',
  async (email, { rejectWithValue }) => {
    try {
      const res = await subscribeNewsletterApi(email)
      if (res.success === false || res.status === false || res.status === 'error') {
        return rejectWithValue(res.message ?? 'Unable to subscribe right now.')
      }
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to subscribe right now.'))
    }
  },
)

const cmsSlice = createSlice({
  name: 'cms',
  initialState,
  reducers: {
    clearNewsletterState(state) {
      state.newsletterStatus = 'idle'
      state.newsletterError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSiteConfig.pending, (state) => {
        state.siteStatus = 'loading'
      })
      .addCase(fetchSiteConfig.fulfilled, (state, action) => {
        state.siteStatus = 'succeeded'
        state.siteConfig = action.payload
      })
      .addCase(fetchSiteConfig.rejected, (state) => {
        state.siteStatus = 'failed'
      })
      .addCase(fetchHomepageContent.pending, (state) => {
        state.homepageStatus = 'loading'
      })
      .addCase(fetchHomepageContent.fulfilled, (state, action) => {
        state.homepageStatus = 'succeeded'
        state.homepage = action.payload
      })
      .addCase(fetchHomepageContent.rejected, (state) => {
        state.homepageStatus = 'failed'
      })
      .addCase(subscribeNewsletter.pending, (state) => {
        state.newsletterStatus = 'loading'
        state.newsletterError = null
      })
      .addCase(subscribeNewsletter.fulfilled, (state) => {
        state.newsletterStatus = 'succeeded'
      })
      .addCase(subscribeNewsletter.rejected, (state, action) => {
        state.newsletterStatus = 'failed'
        state.newsletterError = action.payload ?? 'Unable to subscribe right now.'
      })
  },
})

export const { clearNewsletterState } = cmsSlice.actions

export const selectSiteConfig = (state: RootState) => state.cms.siteConfig
export const selectSiteStatus = (state: RootState) => state.cms.siteStatus
export const selectHomepageContent = (state: RootState) => state.cms.homepage
export const selectHomepageStatus = (state: RootState) => state.cms.homepageStatus
export const selectNewsletterStatus = (state: RootState) => state.cms.newsletterStatus
export const selectNewsletterError = (state: RootState) => state.cms.newsletterError

export default cmsSlice.reducer
