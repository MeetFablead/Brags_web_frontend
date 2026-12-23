import { apiClient } from '@/api/client'

export interface ChatbotPayload {
  message: string
  /** Omitted on the first message; the server then opens a conversation. */
  conversation_id?: number
}

export interface ChatbotReply {
  conversation_id: number
  user_message: string
  reply: string
  quick_replies: string[]
  bot_name: string
  timestamp: string
  /** Rich attachments the assistant may cite. Their shape is not yet settled. */
  brands: unknown[]
  categories: unknown[]
  videos: unknown[]
  sellers: unknown[]
  orders: unknown[]
}

export interface ChatbotResponse {
  status?: 'success' | 'error'
  message?: string
  data?: ChatbotReply
}

export async function sendChatbotMessage(payload: ChatbotPayload) {
  const { data } = await apiClient.post<ChatbotResponse>('customer/chatbot', payload)
  return data
}

/** One suggested topic shown as a chip above the chatbot's input. */
export interface ChatbotMenuItem {
  type: string
  title: string
}

export interface ChatbotMenuResponse {
  /** This endpoint reports success as a boolean, not the usual "success" string. */
  status?: boolean
  message?: string
  data?: ChatbotMenuItem[]
}

export async function fetchChatbotMenu() {
  const { data } = await apiClient.get<ChatbotMenuResponse>('customer/chatbot/list')
  return data
}
