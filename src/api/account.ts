import { apiClient } from '@/api/client'

export interface ChangePasswordPayload {
  current_password: string
  new_password: string
}

export interface ChangePasswordResponse {
  status?: 'success' | 'error'
  message?: string
}

export async function changePassword(payload: ChangePasswordPayload) {
  const { data } = await apiClient.post<ChangePasswordResponse>(
    'customer/change-password',
    payload,
  )
  return data
}
