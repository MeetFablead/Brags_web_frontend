import { apiClient } from '@/api/client'

/**
 * The customer's notification settings — a flat object of booleans.
 *
 * The first five keys are notification *types*; the last two are the delivery
 * *channels* they go out on. The server sends every key on every read, so
 * these are required rather than optional.
 */
export interface NotificationPreferences {
  basket_expiry: boolean
  offers: boolean
  promotional: boolean
  account: boolean
  announcements: boolean
  email_enabled: boolean
  push_enabled: boolean
}

/** The notification types, in the order the settings screen lists them. */
export const PREFERENCE_KEYS = [
  'basket_expiry',
  'offers',
  'promotional',
  'account',
  'announcements',
] as const

/** The delivery channels. */
export const CHANNEL_KEYS = ['email_enabled', 'push_enabled'] as const

export type PreferenceKey = keyof NotificationPreferences

/**
 * The write body. Identical to the read shape — the route takes all seven
 * keys and replaces the stored set with them.
 */
export type UpdateNotificationPreferencesPayload = NotificationPreferences

export interface NotificationPreferencesResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: NotificationPreferences
}

/**
 * Every key, so a partial server response still yields a complete UI state.
 * Defaults mirror the product brief: promotional and announcements are the
 * two the customer opts *into*.
 */
export const DEFAULT_PREFERENCES: NotificationPreferences = {
  basket_expiry: true,
  offers: true,
  promotional: false,
  account: true,
  announcements: false,
  email_enabled: true,
  push_enabled: false,
}

/** Fills in anything the server omitted, so no toggle renders as `undefined`. */
export function normalisePreferences(
  data: Partial<NotificationPreferences> | undefined,
): NotificationPreferences {
  const source = data ?? {}
  const result = { ...DEFAULT_PREFERENCES }
  for (const key of Object.keys(result) as PreferenceKey[]) {
    if (typeof source[key] === 'boolean') result[key] = source[key]
  }
  return result
}

/**
 * Loads the signed-in customer's notification preferences.
 *
 * Requires a bearer token — unauthenticated calls return `jwt_missing`.
 * Supported methods: `GET, HEAD, POST, PUT, PATCH` (verified).
 */
export async function fetchNotificationPreferences(signal?: AbortSignal) {
  const { data } = await apiClient.get<NotificationPreferencesResponse>(
    'customer/notification-preferences',
    { signal },
  )
  return data
}

/**
 * Saves the preferences.
 *
 * Supported methods: `POST, PUT, PATCH` (verified). The body is the same flat
 * object the read returns — all seven keys, verified against the backend
 * contract — and the response echoes the saved state back under `data`, which
 * is what the slice stores rather than the optimistic value.
 *
 * ⚠ Send the whole object, never a diff: the route is a full replace, so
 * posting a single key would reset the other six to whatever the server's own
 * defaults are.
 */
export async function saveNotificationPreferences(
  preferences: UpdateNotificationPreferencesPayload,
  signal?: AbortSignal,
) {
  const { data } = await apiClient.post<NotificationPreferencesResponse>(
    'customer/notification-preferences',
    preferences,
    { signal },
  )
  return data
}
