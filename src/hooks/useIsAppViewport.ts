import { useEffect, useState } from 'react'

/**
 * The width below which this is the mobile web app rather than the website.
 *
 * Must stay in step with the `lg` breakpoint used by `max-lg:`/`lg:` classes,
 * the mobile palette override in `index.css`, and the bottom navigation.
 */
export const APP_VIEWPORT_QUERY = '(max-width: 1023px)'

/**
 * Whether the viewport is the mobile web app.
 *
 * Only for behaviour a CSS variant cannot express — which element is rendered,
 * whether a tap is intercepted. Anything that is purely a matter of appearance
 * belongs in `max-lg:`/`lg:` classes instead, because those cost no JavaScript
 * and cannot flash the wrong layout on first paint.
 *
 * Starts `false` on the server and on the very first client render, so the
 * website layout is what renders before the query is read. A component that
 * must not flash should prefer CSS.
 */
export function useIsAppViewport(): boolean {
  const [isApp, setIsApp] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(APP_VIEWPORT_QUERY).matches,
  )

  useEffect(() => {
    const query = window.matchMedia(APP_VIEWPORT_QUERY)
    const onChange = (event: MediaQueryListEvent) => setIsApp(event.matches)

    // Re-read on mount: the viewport can change between the initial state and
    // this effect, for example when a phone is rotated during hydration.
    setIsApp(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return isApp
}
