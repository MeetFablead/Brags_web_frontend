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
  status?: 'success' | 'error'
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
    user_id?: number
    username?: string
    email?: string
    first_name?: string
    last_name?: string
    display_name?: string
    avatar_url?: string | null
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
  source?: 'web'
  intent?: 'auto' | 'login' | 'register'
  full_name?: string
  phone?: string
  account_type?: 'shopper'
  referral_code?: string
}

export interface MagicLinkVerifyPayload {
  token?: string
  email?: string
  otp?: string
}

export async function requestMagicLinkApi(payload: MagicLinkRequestPayload) {
  const { data } = await apiClient.post<RegisterCustomerResponse>('customer/magic-link/request', {
    source: 'web',
    intent: 'auto',
    account_type: 'shopper',
    ...payload,
  })
  return data
}

export async function resendMagicLinkApi(email: string) {
  const { data } = await apiClient.post<RegisterCustomerResponse>('customer/magic-link/resend', {
    email,
  })
  return data
}

export async function requestOtpApi(payload: {
  email: string
  intent?: 'auto' | 'login' | 'register'
  account_type?: 'shopper'
}) {
  const { data } = await apiClient.post<RegisterCustomerResponse>('customer/otp/request', {
    intent: 'auto',
    account_type: 'shopper',
    ...payload,
  })
  return data
}

export async function resendOtpApi(email: string) {
  const { data } = await apiClient.post<RegisterCustomerResponse>('customer/otp/resend', { email })
  return data
}

export async function verifyOtpApi(payload: { email: string; otp: string }) {
  const { data } = await apiClient.post<RegisterCustomerResponse>('customer/otp/verify', payload)
  return data
}

export async function verifyMagicLinkApi(payload: MagicLinkVerifyPayload) {
  const { data } = await apiClient.post<RegisterCustomerResponse>(
    'customer/magic-link/verify',
    payload,
  )
  return data
}

export type GoogleAuthPayload =
  | {
      id_token: string
      platform: 'brags'
      fcm_token: string
    }
  | {
      authorization_code: string
      redirect_uri: string
      platform: 'brags'
    }

export async function loginWithGoogleApi(payload: GoogleAuthPayload) {
  const { data } = await apiClient.post<RegisterCustomerResponse>('customer/auth/google', payload)
  return data
}

export interface AppleAuthPayload {
  id_token?: string
  authorization_code?: string
  redirect_uri?: string
  full_name?: string
  first_name?: string
  last_name?: string
  platform?: 'brags' | 'shnoup'
}

export async function loginWithAppleApi(payload: AppleAuthPayload) {
  const { data } = await apiClient.post<RegisterCustomerResponse>('customer/auth/apple', payload)
  return data
}

export async function deleteCustomerAccount() {
  const { data } = await apiClient.delete<RegisterCustomerResponse>('customer/delete-account')
  return data
}
