import { apiClient } from '@/api/client'

/**
 * The slugs the server accepts.
 *
 * Verified against staging, which enumerates them in its own 404 message:
 * "Allowed slugs: privacy, terms, cookies, accessibility, modern-slavery."
 *
 * ⚠ `our-story` is **not** among them — it returns 404 `invalid_legal_slug`,
 * despite being listed in the 23 December API contract. Our Story needs its
 * own source.
 */
export const LEGAL_SLUGS = [
  'privacy',
  'terms',
  'cookies',
  'accessibility',
  'modern-slavery',
] as const

export type LegalSlug = (typeof LEGAL_SLUGS)[number]

export function isLegalSlug(value: string): value is LegalSlug {
  return (LEGAL_SLUGS as readonly string[]).includes(value)
}

export interface LegalDocument {
  slug: string
  title: string
  /** ⚠ Raw HTML, not plain text or Markdown. See `LegalPage` for handling. */
  body: string
  /** ISO 8601 with offset. */
  last_updated: string
}

export interface LegalResponse {
  status?: 'success' | 'error'
  /** `invalid_legal_slug` when the slug is not one of `LEGAL_SLUGS`. */
  code?: string
  message?: string
  data?: LegalDocument
}

/**
 * One legal document. Public — no bearer token.
 *
 * An unknown slug returns HTTP 404 with `code: "invalid_legal_slug"`, so
 * callers should keep to `LEGAL_SLUGS` rather than passing user input through.
 */
export async function fetchLegalDocument(slug: LegalSlug, signal?: AbortSignal) {
  const { data } = await apiClient.get<LegalResponse>(
    `brags/legal/${encodeURIComponent(slug)}`,
    { signal },
  )
  return data
}
