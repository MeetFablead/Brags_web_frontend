import { apiClient } from '@/api/client'

/**
 * One entry in the notification feed.
 *
 * ⚠ Staging returns `items: []` for every account we can reach, so the server
 * has never shown us a populated row. Every field below is therefore optional
 * and the renderer falls back gracefully — do NOT tighten these to required
 * until a real payload has been observed. `id` and `title` are the only two
 * the UI genuinely needs; a row missing both is dropped.
 */
export interface NotificationItem {
  id?: number | string
  /** Free-form discriminator, e.g. `basket_expiry`, `offer`, `account`. */
  type?: string
  title?: string
  /** Body copy. May be `message` on some WP builds, so both are read. */
  body?: string
  message?: string
  /** Unix seconds, a numeric string, or an ISO date. */
  created_at?: number | string
  date?: number | string
  read?: boolean
  is_read?: boolean
  /** In-app path or absolute URL to open when the row is activated. */
  link?: string
  url?: string
  image?: string
}

/** The paginated envelope under `data`. */
export interface NotificationsData {
  items: NotificationItem[]
  unread_count: number
  total: number
  page: number
  per_page: number
  pages: number
}

export interface NotificationsResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: NotificationsData
}

/** Optional pagination controls. The server defaults to page 1, 20 per page. */
export interface NotificationsParams {
  page?: number
  per_page?: number
}

/**
 * Loads the signed-in customer's notification feed.
 *
 * Requires a bearer token — unauthenticated calls return `jwt_missing`.
 * Supported methods: `GET, HEAD` (verified; everything else 404s or 405s).
 *
 * ⚠ There is no companion mark-as-read route. `customer/notifications/read`,
 * `.../mark-read` and `.../unread-count` all return 404, so `unread_count`
 * can be displayed but cannot yet be cleared from the web client.
 */
export async function fetchNotifications(
  params?: NotificationsParams,
  signal?: AbortSignal,
) {
  const { data } = await apiClient.get<NotificationsResponse>('customer/notifications', {
    ...(params && { params }),
    signal,
  })
  return data
}

/** The row returned after marking one notification read. */
export interface MarkNotificationReadData {
  id: number
  is_read: boolean
}

export interface MarkNotificationReadResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: MarkNotificationReadData
}

/**
 * Marks one notification as read.
 *
 * Requires a bearer token. Supported methods: `POST, PUT` (verified) on
 * `customer/notifications/{id}/read`. The route takes no body — the id in the
 * path is the whole request.
 *
 * ⚠ There is no bulk route: `notifications/read-all` and
 * `notifications/mark-all-read` both 404, so a "Mark all as read" control
 * would have to fan out one call per unread row. There is no delete route
 * either, so notifications cannot be dismissed, only read.
 */
export async function markNotificationRead(
  id: number | string,
  signal?: AbortSignal,
) {
  const { data } = await apiClient.put<MarkNotificationReadResponse>(
    `customer/notifications/${encodeURIComponent(String(id))}/read`,
    // The route accepts no body, but Axios needs a second argument for PUT.
    undefined,
    { signal },
  )
  return data
}

/** Normalised shape the UI renders, built from whichever aliases are present. */
export interface NotificationEntry {
  /** Stable React key. Synthesised when the server sent no id. */
  id: string
  /**
   * The server's own id, or `null` when the row arrived without one. Only a
   * row with a real id can be marked read — the synthesised key would 404.
   */
  serverId: number | string | null
  type: string | null
  title: string
  body: string | null
  /** Milliseconds since the epoch, or `null` when the server sent no date. */
  timestamp: number | null
  read: boolean
  link: string | null
  image: string | null
}

/** Unix seconds, numeric strings and ISO dates all arrive from this API. */
function toTimestamp(value: number | string | undefined): number | null {
  if (typeof value === 'number') return value > 1e12 ? value : value * 1000
  if (typeof value !== 'string' || value.trim() === '') return null
  const numeric = Number(value)
  if (Number.isFinite(numeric)) return numeric > 1e12 ? numeric : numeric * 1000
  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? null : parsed
}

/** Maps a raw row, or `null` when it carries nothing worth showing. */
export function toNotificationEntry(
  item: NotificationItem,
  index: number,
): NotificationEntry | null {
  const title = item.title?.trim() ?? ''
  const body = (item.body ?? item.message)?.trim() ?? ''
  if (title === '' && body === '') return null

  return {
    id: item.id !== undefined ? String(item.id) : `notification-${index}`,
    serverId: item.id ?? null,
    type: item.type?.trim() || null,
    title: title || 'Notification',
    body: body || null,
    timestamp: toTimestamp(item.created_at ?? item.date),
    read: item.read ?? item.is_read ?? false,
    link: item.link ?? item.url ?? null,
    image: item.image ?? null,
  }
}
