import {
  fetchChatbotMenu,
  sendChatbotMessage,
  type ChatbotMenuItem,
  type ChatbotReply,
} from '@/api/support'
import { getApiErrorMessage } from '@/api/client'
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
  conversationId: number | null
  messages: ChatMessage[]
  quickReplies: string[]
  botName: string | null
  status: RequestStatus
  error: string | null
  /** Suggested topics from customer/chatbot/list, shown before the first reply. */
  menu: ChatbotMenuItem[]
  menuStatus: RequestStatus
  menuError: string | null
}

const initialState: SupportState = {
  conversationId: null,
  messages: [GREETING],
  quickReplies: [],
  botName: null,
  status: 'idle',
  error: null,
  menu: [],
  menuStatus: 'idle',
  menuError: null,
}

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

export const askAssistant = createAsyncThunk<ChatbotReply, string, { state: RootState; rejectValue: string }>(
  'support/askAssistant',
  async (message, { getState, rejectWithValue }) => {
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
      return rejectWithValue(
        getApiErrorMessage(error, 'The assistant is unavailable right now.'),
      )
    }
  },
)

const supportSlice = createSlice({
  name: 'support',
  initialState,
  reducers: {
    clearChatError(state) {
      state.error = null
      if (state.status === 'failed') state.status = 'idle'
    },
    resetChat(state) {
      state.conversationId = null
      state.messages = [GREETING]
      state.quickReplies = []
      state.botName = null
      state.status = 'idle'
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(askAssistant.pending, (state, action) => {
        state.status = 'loading'
        state.error = null
        state.messages.push({
          id: action.meta.requestId,
          from: 'you',
          text: action.meta.arg,
        })
      })
      .addCase(askAssistant.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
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
        state.status = 'failed'
        state.error = action.payload ?? 'The assistant is unavailable right now.'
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

export const { clearChatError, resetChat } = supportSlice.actions

export const selectChatMessages = (state: RootState) => state.support.messages
export const selectChatQuickReplies = (state: RootState) => state.support.quickReplies
export const selectChatStatus = (state: RootState) => state.support.status
export const selectChatError = (state: RootState) => state.support.error
export const selectChatBotName = (state: RootState) => state.support.botName
export const selectChatMenu = (state: RootState) => state.support.menu
export const selectChatMenuStatus = (state: RootState) => state.support.menuStatus
export const selectChatMenuError = (state: RootState) => state.support.menuError

export default supportSlice.reducer
