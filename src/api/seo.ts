import { apiClient } from '@/api/client'

export interface SeoData {
  meta_title?: string
  meta_description?: string
  meta_keywords?: string
  h1_title?: string
  canonical_url?: string
  robots?: string
  og_title?: string
  og_description?: string
  og_image?: string
  og_image_alt?: string
}

export interface RouteSeoResponse {
  status?: 'success' | 'error'
  path?: string
  source?: string
  seo?: SeoData
  data?: {
    path?: string
    source?: string
    seo?: SeoData
  }
}

/**
 * Normalizes React Router paths to the canonical backend SEO route paths
 * when the frontend alias differs (e.g. `/category/12` -> `/categories/12`).
 */
export function toBackendSeoPath(pathname: string): string {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/'
  if (clean.startsWith('/category/')) return clean.replace(/^\/category\//, '/categories/')
  if (clean.startsWith('/listing/')) return clean.replace(/^\/listing\//, '/listings/')
  if (clean.startsWith('/web-card/')) return clean.replace(/^\/web-card\//, '/listings/')
  if (clean.startsWith('/business/')) return clean.replace(/^\/business\//, '/businesses/')
  if (clean === '/local-businesses') return '/businesses'
  if (clean === '/brag-drop') return '/bragdrop'
  return clean
}

/**
 * Fetches dynamic SEO metadata for any static or fallback route from
 * `GET /wp-json/brags/v1/cms/seo?path=...`.
 */
export async function fetchRouteSeo(
  path: string,
  signal?: AbortSignal,
): Promise<SeoData | null> {
  const { data } = await apiClient.get<RouteSeoResponse>('cms/seo', {
    params: { path: toBackendSeoPath(path) },
    signal,
  })
  return data.seo ?? data.data?.seo ?? null
}
