import type { SeoData } from '@/api/seo'
import { useEffect } from 'react'

const DEFAULT_TITLE = 'Brags — Find anything. Anywhere.'
const DEFAULT_DESCRIPTION =
  'Brags — find anything, anywhere. Search, browse and discover products, services, experiences and businesses locally, nationally and worldwide.'

function upsertMeta(attr: 'name' | 'property', key: string, content?: string) {
  const selector = `meta[${attr}="${key}"]`
  const existing = document.head.querySelector<HTMLMetaElement>(selector)
  const value = content?.trim()

  if (!value) {
    existing?.remove()
    return
  }

  if (existing) {
    existing.setAttribute('content', value)
    return
  }

  const meta = document.createElement('meta')
  meta.setAttribute(attr, key)
  meta.setAttribute('content', value)
  document.head.appendChild(meta)
}

function upsertCanonical(href?: string) {
  const existing = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  const value = href?.trim()

  if (!value) {
    existing?.remove()
    return
  }

  if (existing) {
    existing.setAttribute('href', value)
    return
  }

  const link = document.createElement('link')
  link.setAttribute('rel', 'canonical')
  link.setAttribute('href', value)
  document.head.appendChild(link)
}

export interface SeoHeadProps {
  seo?: SeoData | null
}

/**
 * Applies dynamic SEO `<title>`, `<meta>`, `<link rel="canonical">`, and
 * Open Graph tags to `document.head` (React 19 compatible, no Helmet needed).
 */
export function SeoHead({ seo }: SeoHeadProps) {
  useEffect(() => {
    if (!seo) return

    const title = seo.meta_title?.trim() || DEFAULT_TITLE
    const description = seo.meta_description?.trim() || DEFAULT_DESCRIPTION
    const ogTitle = seo.og_title?.trim() || title
    const ogDescription = seo.og_description?.trim() || description

    document.title = title
    upsertMeta('name', 'description', description)
    upsertMeta('name', 'keywords', seo.meta_keywords)
    upsertMeta('name', 'robots', seo.robots)
    upsertCanonical(seo.canonical_url)

    upsertMeta('property', 'og:type', 'website')
    upsertMeta('property', 'og:title', ogTitle)
    upsertMeta('property', 'og:description', ogDescription)
    upsertMeta('property', 'og:url', seo.canonical_url)
    upsertMeta('property', 'og:image', seo.og_image)
    upsertMeta('property', 'og:image:alt', seo.og_image_alt)
  }, [seo])

  return null
}
