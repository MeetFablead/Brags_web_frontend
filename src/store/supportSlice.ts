import { getApiErrorMessage } from '@/api/client'
import {
  createSupportCase,
  fetchChatbotMenu,
  fetchChatbotTopic,
  getSupportCase,
  listCustomerFaqs,
  listSupportCases,
  sendChatbotMessage,
  type ChatbotMenuItem,
  type ChatbotReply,
  type ChatbotTopic,
  type FaqItem,
  type SupportCase,
} from '@/api/support'
import type { RootState } from '@/store'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

export interface ChatMessage {
  id: string
  from: 'bot' | 'you'
  text: string
}

/** Shown until the assistant sends its own suggestions. */
export const DEFAULT_QUICK_REPLIES = [
  'How long do Basket items last?',
  'How do I use a Shnoupon?',
  'I need to speak to someone',
]

const GREETING: ChatMessage = {
  id: 'greeting',
  from: 'bot',
  text: 'Hi — I’m the Brags assistant. Ask me about searching, your Basket, Shnoupons or your account. I can hand you to a human if you need one.',
}

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

interface SupportState {
  // Help centre: FAQs and support cases.
  faqs: FaqItem[]
  faqsStatus: RequestStatus
  cases: SupportCase[]
  selectedCase: SupportCase | null
  status: RequestStatus
  submitting: boolean
  error: string | null
  // Chatbot.
  conversationId: number | null
  messages: ChatMessage[]
  quickReplies: string[]
  botName: string | null
  chatStatus: RequestStatus
  chatError: string | null
  /** Suggested topics from customer/chatbot/list, shown before the first reply. */
  menu: ChatbotMenuItem[]
  menuStatus: RequestStatus
  menuError: string | null
}

const initialState: SupportState = {
  faqs: [],
  faqsStatus: 'idle',
  cases: [],
  selectedCase: null,
  status: 'idle',
  submitting: false,
  error: null,
  conversationId: null,
  messages: [GREETING],
  quickReplies: [],
  botName: null,
  chatStatus: 'idle',
  chatError: null,
  menu: [],
  menuStatus: 'idle',
  menuError: null,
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

export const fetchSupportCaseById = createAsyncThunk<SupportCase, string, { rejectValue: string }>(
  'support/fetchCaseById',
  async (id, { rejectWithValue }) => {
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
  },
)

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

export const askAssistant = createAsyncThunk<
  ChatbotReply,
  string,
  { state: RootState; rejectValue: string }
>('support/askAssistant', async (message, { getState, rejectWithValue }) => {
  try {
    const { conversationId } = getState().support
    const res = await sendChatbotMessage({
      message,
      ...(conversationId !== null ? { conversation_id: conversationId } : {}),
    })
    if (res.status === 'error' || !res.data) {
      return rejectWithValue(res.message ?? 'The assistant is unavailable right now.')
    }
    return res.data
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'The assistant is unavailable right now.'))
  }
})

export const loadChatbotMenu = createAsyncThunk<ChatbotMenuItem[], void, { rejectValue: string }>(
  'support/loadChatbotMenu',
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetchChatbotMenu()
      if (res.status === false) {
        return rejectWithValue(res.message ?? 'Unable to load the suggested topics.')
      }
      return res.data ?? []
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load the suggested topics.'))
    }
  },
)

/** A menu chip: its title is echoed into the thread, its type is requested. */
export interface ChatbotTopicArg {
  type: string
  title: string
}

export const openChatbotTopic = createAsyncThunk<
  ChatbotTopic,
  ChatbotTopicArg,
  { rejectValue: string }
>('support/openChatbotTopic', async ({ type }, { rejectWithValue }) => {
  try {
    const res = await fetchChatbotTopic(type)
    if (res.status === false || !res.data) {
      return rejectWithValue(res.message ?? 'Unable to load this topic.')
    }
    return res.data
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to load this topic.'))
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
    clearChatError(state) {
      state.chatError = null
      if (state.chatStatus === 'failed') state.chatStatus = 'idle'
    },
    resetChat(state) {
      state.conversationId = null
      state.messages = [GREETING]
      state.quickReplies = []
      state.botName = null
      state.chatStatus = 'idle'
      state.chatError = null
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
      .addCase(askAssistant.pending, (state, action) => {
        state.chatStatus = 'loading'
        state.chatError = null
        state.messages.push({
          id: action.meta.requestId,
          from: 'you',
          text: action.meta.arg,
        })
      })
      .addCase(askAssistant.fulfilled, (state, action) => {
        state.chatStatus = 'succeeded'
        state.chatError = null
        state.conversationId = action.payload.conversation_id
        state.botName = action.payload.bot_name
        state.quickReplies = action.payload.quick_replies
        state.messages.push({
          id: `${action.meta.requestId}-reply`,
          from: 'bot',
          text: action.payload.reply,
        })
      })
      .addCase(askAssistant.rejected, (state, action) => {
        state.chatStatus = 'failed'
        state.chatError = action.payload ?? 'The assistant is unavailable right now.'
      })
      .addCase(openChatbotTopic.pending, (state, action) => {
        state.chatStatus = 'loading'
        state.chatError = null
        state.messages.push({
          id: action.meta.requestId,
          from: 'you',
          text: action.meta.arg.title,
        })
      })
      .addCase(openChatbotTopic.fulfilled, (state, action) => {
        state.chatStatus = 'succeeded'
        state.chatError = null
        state.messages.push({
          id: `${action.meta.requestId}-topic`,
          from: 'bot',
          text: action.payload.description,
        })
      })
      .addCase(openChatbotTopic.rejected, (state, action) => {
        state.chatStatus = 'failed'
        state.chatError = action.payload ?? 'Unable to load this topic.'
      })
      .addCase(loadChatbotMenu.pending, (state) => {
        state.menuStatus = 'loading'
        state.menuError = null
      })
      .addCase(loadChatbotMenu.fulfilled, (state, action) => {
        state.menuStatus = 'succeeded'
        state.menuError = null
        state.menu = action.payload
      })
      .addCase(loadChatbotMenu.rejected, (state, action) => {
        state.menuStatus = 'failed'
        state.menuError = action.payload ?? 'Unable to load the suggested topics.'
      })
  },
})

export const { clearSupportError, clearSelectedCase, clearChatError, resetChat } =
  supportSlice.actions

export const selectFaqs = (state: RootState) => state.support.faqs
export const selectFaqsStatus = (state: RootState) => state.support.faqsStatus
export const selectSupportCases = (state: RootState) => state.support.cases
export const selectSelectedSupportCase = (state: RootState) => state.support.selectedCase
export const selectSupportStatus = (state: RootState) => state.support.status
export const selectSupportSubmitting = (state: RootState) => state.support.submitting
export const selectSupportError = (state: RootState) => state.support.error

export const selectChatMessages = (state: RootState) => state.support.messages
export const selectChatQuickReplies = (state: RootState) => state.support.quickReplies
export const selectChatStatus = (state: RootState) => state.support.chatStatus
export const selectChatError = (state: RootState) => state.support.chatError
export const selectChatBotName = (state: RootState) => state.support.botName
export const selectChatMenu = (state: RootState) => state.support.menu
export const selectChatMenuStatus = (state: RootState) => state.support.menuStatus
export const selectChatMenuError = (state: RootState) => state.support.menuError

export default supportSlice.reducer
