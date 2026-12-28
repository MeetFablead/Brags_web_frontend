import { fetchRouteSeo, type SeoData } from '@/api/seo'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

export interface UseRouteSeoOptions {
  overridePath?: string
  skip?: boolean
}

/**
 * Loads dynamic SEO metadata for the current route via `GET /cms/seo?path=...`.
 * Fails silently so page rendering is never blocked if the SEO endpoint errors.
 */
export function useRouteSeo(options: UseRouteSeoOptions = {}): SeoData | null {
  const { pathname } = useLocation()
  const targetPath = options.overridePath || pathname || '/'
  const skip = Boolean(options.skip)
  const [state, setState] = useState<{ path: string; seo: SeoData | null }>({
    path: '',
    seo: null,
  })

  useEffect(() => {
    if (skip) return
    const controller = new AbortController()

    fetchRouteSeo(targetPath, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setState({ path: targetPath, seo: result })
        }
      })
      .catch(() => {
        // Fail silently so page rendering is never blocked.
      })

    return () => {
      controller.abort()
    }
  }, [targetPath, skip])

  if (skip || state.path !== targetPath) return null
  return state.seo
}
