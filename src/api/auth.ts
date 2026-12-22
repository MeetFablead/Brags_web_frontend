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

export async function registerCustomer(payload: RegisterCustomerPayload) {
  const { data } = await apiClient.post<RegisterCustomerResponse>('customer/register', payload)
  return data
}
