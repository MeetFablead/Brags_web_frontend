import axios, { type AxiosError } from 'axios'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL ?? import.meta.env.VITE_API_BASE_URL ?? '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    // Brags and Shnoup share one backend; this names which front end is calling.
    'X-Platform': 'brags',
  },
})

/**
 * Attaches Redux-backed auth token injection and 401 sign-out handling without
 * creating a circular import between `apiClient` and `store`.
 */
export function setupApiInterceptors(getToken: () => string | null, onUnauthorized: () => void) {
  apiClient.interceptors.request.use((config) => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  apiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (error.response?.status === 401) {
        onUnauthorized()
      }
      return Promise.reject(error)
    },
  )
}

/** Extracts a readable error message from an Axios or unknown error. */
export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message ?? fallback
  }
  if (error instanceof Error) return error.message
  return fallback
}
