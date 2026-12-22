import { apiClient } from '@/api/client'

export interface AddressPayload {
  address_1?: string
  city?: string
  postcode?: string
  country?: string
}

export interface CustomerProfile {
  user_id?: number | string
  full_name?: string
  first_name?: string
  last_name?: string
  display_name?: string
  email?: string
  phone?: string
  account_type?: string
  avatar?: string
  billing_address?: AddressPayload
  shipping_address?: AddressPayload
}

export interface UpdateProfileJsonPayload {
  full_name?: string
  first_name?: string
  last_name?: string
  phone?: string
  account_type?: string
  avatar?: string
  billing_address?: AddressPayload
  shipping_address?: AddressPayload
}

export interface ProfileApiResponse {
  status?: string
  success?: boolean
  message?: string
  data?: CustomerProfile
  user?: CustomerProfile
}

export async function getCustomerProfile() {
  const { data } = await apiClient.get<ProfileApiResponse>('customer/profile')
  return data
}

export async function updateCustomerProfileJson(payload: UpdateProfileJsonPayload) {
  const { data } = await apiClient.put<ProfileApiResponse>('customer/profile', payload)
  return data
}

export async function updateCustomerProfileMultipart(formData: FormData) {
  const { data } = await apiClient.post<ProfileApiResponse>('customer/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}
