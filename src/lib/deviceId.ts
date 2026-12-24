const STORAGE_KEY = 'brags.device_id'

let cached: string | null = null

/**
 * A stable per-browser id, so a guest's recently viewed listings follow them
 * between visits. The server accepts either this or a bearer token as the
 * identity behind `customer/recently-viewed`.
 *
 * It identifies a browser, not a person: it is generated locally, carries no
 * personal data, and is replaced if storage is cleared.
 */
export function getDeviceId(): string {
  if (cached) return cached

  try {
    const existing = window.localStorage.getItem(STORAGE_KEY)
    if (existing) {
      cached = existing
      return existing
    }

    const created = crypto.randomUUID()
    window.localStorage.setItem(STORAGE_KEY, created)
    cached = created
    return created
  } catch {
    // Private browsing can refuse storage; a per-session id still works.
    cached ??= crypto.randomUUID()
    return cached
  }
}
