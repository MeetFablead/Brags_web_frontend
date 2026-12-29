/**
 * Opening Shnoup from Brags.
 *
 * The consumer taps one button — "Open Shnoup App" — and should land in the
 * Shnoup app when it is installed, and somewhere sensible when it is not. The
 * brief requires the switch itself (item 4/6, "Open Shnoup App and Explore on
 * Web buttons"); the deep-link guide supplies the identifiers.
 *
 * There is no reliable way for a web page to ask whether an app is installed,
 * so each platform gets the approach that works there:
 *
 * - **Android** uses an `intent://` URL. Chrome, Edge and Samsung Internet
 *   read `S.browser_fallback_url` and go there themselves when the app is
 *   missing, which is more dependable than any timer.
 * - **iOS** has no such mechanism, so the custom scheme is tried and a timer
 *   sends the consumer on if the page is still in front a moment later.
 * - **Desktop** has no app at all, so it goes straight to the web app rather
 *   than firing a scheme that the browser will refuse.
 */

/** The Shnoup web app — the fallback, and the "Explore on Web" destination. */
export const SHNOUP_WEB_URL = 'https://app.shnoup.com'
export const SHNOUP_APP_SCHEME = 'shnoup://'
export const SHNOUP_ANDROID_PACKAGE = 'com.snhoups.snhoup'
export const SHNOUP_PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${SHNOUP_ANDROID_PACKAGE}`
export const SHNOUP_APP_STORE_URL = 'https://apps.apple.com/app/shnoup/id6792732671'

/** How long to wait for the app to take over before giving up (iOS). */
const APP_OPEN_TIMEOUT_MS = 1500

type Platform = 'android' | 'ios' | 'desktop'

function detectPlatform(): Platform {
  const ua = navigator.userAgent || ''
  if (/android/i.test(ua)) return 'android'
  // iPadOS 13+ reports as a Mac, so a touch-capable "Mac" is an iPad.
  if (/iPad|iPhone|iPod/.test(ua)) return 'ios'
  if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return 'ios'
  return 'desktop'
}

/** `brag-drop` from `/brag-drop/`, so callers can pass either spelling. */
function cleanPath(path: string): string {
  return path.replace(/^\/+/, '')
}

export interface OpenShnoupOptions {
  /**
   * Where to send a consumer who does not have the app.
   *
   * `store` (the default for the "Open Shnoup App" button) offers to install
   * it, which is what that button promises. `web` opens the Shnoup web app
   * instead, for entry points that should never leave the browser.
   */
  fallback?: 'store' | 'web'
}

function fallbackUrl(platform: Platform, options: OpenShnoupOptions, path: string): string {
  const web = `${SHNOUP_WEB_URL}/${path}`.replace(/\/$/, '')
  if (options.fallback === 'web') return web
  if (platform === 'android') return SHNOUP_PLAY_STORE_URL
  if (platform === 'ios') return SHNOUP_APP_STORE_URL
  return web
}

/**
 * Opens Shnoup, preferring the installed app.
 *
 * `path` is an optional in-app destination, e.g. `offers`. It is passed to the
 * app as `shnoup://offers` and used on the web fallback as
 * `https://app.shnoup.com/offers`, so a future "open this listing in Shnoup"
 * needs no change here.
 */
export function openShnoup(path = '', options: OpenShnoupOptions = {}): void {
  const platform = detectPlatform()
  const target = cleanPath(path)
  const onward = fallbackUrl(platform, options, target)

  // No app to open: the web app is the destination, not a fallback.
  if (platform === 'desktop') {
    window.open(`${SHNOUP_WEB_URL}/${target}`.replace(/\/$/, ''), '_blank', 'noopener,noreferrer')
    return
  }

  /*
   * Once the app takes over, this page is hidden or unloaded. Either event
   * cancels the fallback, so a consumer who does have Shnoup is not dropped
   * into the store behind it when they come back.
   */
  let timer: number | undefined
  const cancel = () => {
    if (timer !== undefined) window.clearTimeout(timer)
    timer = undefined
  }
  document.addEventListener('visibilitychange', cancel, { once: true })
  window.addEventListener('pagehide', cancel, { once: true })

  if (platform === 'android') {
    /*
     * Chrome handles the fallback itself from `browser_fallback_url`. The
     * timer stays as a backstop for the Android browsers that ignore
     * `intent://` altogether and simply do nothing.
     */
    timer = window.setTimeout(() => {
      if (document.visibilityState === 'visible') window.location.href = onward
    }, APP_OPEN_TIMEOUT_MS)

    window.location.href =
      `intent://${target}#Intent;scheme=shnoup;package=${SHNOUP_ANDROID_PACKAGE};` +
      `S.browser_fallback_url=${encodeURIComponent(onward)};end`
    return
  }

  // iOS: try the scheme, then move on if nothing took over.
  timer = window.setTimeout(() => {
    if (document.visibilityState === 'visible') window.location.href = onward
  }, APP_OPEN_TIMEOUT_MS)

  window.location.href = `${SHNOUP_APP_SCHEME}${target}`
}
