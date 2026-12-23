import { apiClient } from '@/api/client'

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
  const { data } = await apiClient.get<SupportCaseResponse>(`support/cases/${encodeURIComponent(id)}`)
  return data
}

export async function createSupportCase(formData: FormData) {
  const { data } = await apiClient.post<SupportCaseResponse>('support/cases', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}
