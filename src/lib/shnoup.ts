/** The web fallback used when the `shnoup://` app scheme is unavailable. */
export const SHNOUP_WEB_URL = 'https://app.shnoup.com'
export const SHNOUP_APP_SCHEME = 'shnoup://'

/**
 * Tries the Shnoup app first, then falls back to the web app. On the website
 * the scheme almost always fails silently, so the timer does the real work.
 */
export function openShnoup() {
  const fallback = window.setTimeout(() => {
    window.open(SHNOUP_WEB_URL, '_blank', 'noopener,noreferrer')
  }, 600)

  const onHide = () => window.clearTimeout(fallback)
  document.addEventListener('visibilitychange', onHide, { once: true })

  window.location.href = SHNOUP_APP_SCHEME
}
