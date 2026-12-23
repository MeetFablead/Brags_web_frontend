import { apiClient } from '@/api/client'

export interface RegisterCustomerPayload {
  full_name: string
  email: string
  phone: string
  password: string
  account_type: 'shopper'
  fcm_token: string
  referral_code: string
}

export interface RegisterCustomerResponse {
  success?: boolean
  message?: string
  token?: string
  access_token?: string
  user?: {
    id?: string | number
    full_name?: string
    name?: string
    email: string
  }
  data?: {
    token?: string
    access_token?: string
    user?: {
      id?: string | number
      full_name?: string
      name?: string
      email: string
    }
  }
}

export interface LoginCustomerPayload {
  email: string
  password: string
  fcm_token: string
}

export async function registerCustomer(payload: RegisterCustomerPayload) {
  const { data } = await apiClient.post<RegisterCustomerResponse>('customer/register', payload)
  return data
}

export interface ForgotPasswordPayload {
  email: string
}

export interface ForgotPasswordResponse {
  status?: 'success' | 'error'
  message?: string
}

export async function forgotPassword(payload: ForgotPasswordPayload) {
  const { data } = await apiClient.post<ForgotPasswordResponse>('customer/forgot-password', payload)
  return data
}

export async function loginCustomer(payload: LoginCustomerPayload) {
  const { data } = await apiClient.post<RegisterCustomerResponse>('customer/login', payload)
  return data
}

export async function logoutCustomer() {
  const { data } = await apiClient.post<RegisterCustomerResponse>('customer/logout')
  return data
}

export interface MagicLinkRequestPayload {
  email: string
  full_name?: string
  phone?: string
  account_type?: 'shopper'
}

export interface MagicLinkVerifyPayload {
  token?: string
  email?: string
  otp?: string
}

export async function requestMagicLinkApi(payload: MagicLinkRequestPayload) {
  const { data } = await apiClient.post<RegisterCustomerResponse>(
    'customer/magic-link/request',
    payload,
  )
  return data
}

export async function verifyMagicLinkApi(payload: MagicLinkVerifyPayload) {
  const { data } = await apiClient.post<RegisterCustomerResponse>(
    'customer/magic-link/verify',
    payload,
  )
  return data
}

export async function deleteCustomerAccount() {
  const { data } = await apiClient.delete<RegisterCustomerResponse>('customer/delete-account')
  return data
}
