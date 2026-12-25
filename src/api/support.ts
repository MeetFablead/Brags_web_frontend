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

/** The canned answer behind one menu topic. */
export interface ChatbotTopic {
  topic: string
  description: string
}

export interface ChatbotTopicResponse {
  /** Like the menu endpoint, this one reports success as a boolean. */
  status?: boolean
  message?: string
  /** Echoes the requested topic key, e.g. "how_to_use". */
  type?: string
  data?: ChatbotTopic
}

export async function fetchChatbotTopic(type: string) {
  const { data } = await apiClient.get<ChatbotTopicResponse>(
    `customer/chatbot/${encodeURIComponent(type)}`,
  )
  return data
}

export interface SupportCase {
  id: string
  case_number?: string
  subject: string
  category?: string
  message?: string
  status: string
  updated?: string
  updated_at?: string
  attachment_url?: string
}

export interface SupportCasesResponse {
  status?: string
  success?: boolean
  message?: string
  data?: SupportCase[]
  cases?: SupportCase[]
}

export interface SupportCaseResponse {
  status?: string
  success?: boolean
  message?: string
  data?: SupportCase
  case?: SupportCase
}

export interface FaqItem {
  id?: number | string
  question?: string
  answer?: string
  reply?: string
  title?: string
  content?: string
  q?: string
  a?: string
}

export interface FaqsResponse {
  status?: boolean | string
  success?: boolean
  message?: string
  count?: number
  data?: FaqItem[]
}

export async function listCustomerFaqs() {
  const { data } = await apiClient.get<FaqsResponse>('customer/faqs')
  return data
}

export async function listSupportCases() {
  const { data } = await apiClient.get<SupportCasesResponse>('support/cases')
  return data
}

export async function getSupportCase(id: string) {
  const { data } = await apiClient.get<SupportCaseResponse>(
    `support/cases/${encodeURIComponent(id)}`,
  )
  return data
}

export async function createSupportCase(formData: FormData) {
  const { data } = await apiClient.post<SupportCaseResponse>('support/cases', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}
