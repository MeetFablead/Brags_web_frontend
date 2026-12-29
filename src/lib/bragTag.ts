/**
 * BragTag — the permanent, platform-wide reference for a listing, e.g.
 * `BR000139` (brief item 31). The backend generates it and returns it as
 * `brags_tag`; it is shared with Shnoup and shown in the Business Centre.
 *
 * It replaces the internal database id in public listing URLs:
 *
 *     /listing/139                        → old, still accepted
 *     /listing/garden-furniture-BR000139  → canonical
 *
 * Old links must keep working, so everything here is written to degrade: a
 * listing whose record carries no BragTag still addresses by id, and a URL
 * that carries only an id still resolves.
 */

/** `BR` followed by digits, anywhere in a path segment. */
const BRAG_TAG_PATTERN = /BR\d+/i

/** The BragTag at the end of a slug, e.g. `...-BR000139`. */
const TRAILING_BRAG_TAG = /-(BR\d+)$/i

/** A whole segment that is nothing but a BragTag. */
const BARE_BRAG_TAG = /^(BR\d+)$/i

/** True when the text looks like a BragTag, so search can route it. */
export function isBragTag(value: string): boolean {
  return BARE_BRAG_TAG.test(value.trim())
}

/** Normalises a BragTag for comparison: trimmed and upper case. */
export function normaliseBragTag(value: string): string {
  return value.trim().toUpperCase()
}

/**
 * The SEO-friendly half of the URL: the title, lower-cased, punctuation
 * dropped and spaces hyphenated. Capped so a long title cannot produce an
 * unwieldy path; the BragTag, not the slug, is what identifies the listing.
 */
function titleSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFKD')
    // Strip accents, then anything that is not a letter, digit or space.
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .slice(0, 60)
    .replace(/-+$/, '')
}

/**
 * The public path segment for a listing: `garden-furniture-BR000139`.
 *
 * Falls back to the id when the record carries no BragTag, which keeps every
 * link working while the backend fills the field in.
 *
 * ⚠ The field is free text on the publishing side, and staging holds records
 * whose `brags_tag` is something like "test". Only a well-formed tag goes into
 * a URL — anything else would build a path that cannot be parsed back, so the
 * id is used instead.
 */
export function listingSlug(
  id: string,
  title: string | undefined,
  bragTag: string | undefined,
): string {
  const tag = bragTag?.trim()
  if (!tag || !isBragTag(tag)) return id

  const slug = titleSlug(title ?? '')
  return slug ? `${slug}-${normaliseBragTag(tag)}` : normaliseBragTag(tag)
}

export interface ParsedListingParam {
  /** Present when the segment carried a BragTag. */
  bragTag?: string
  /** Present when the segment was (or ended in) a numeric database id. */
  id?: number
}

/**
 * Reads a `/listing/:param` segment.
 *
 * Accepts, in order: a bare numeric id (`139`), a slug ending in a BragTag
 * (`garden-furniture-BR000139`), and a bare BragTag (`BR000139`). A title that
 * changes does not break the link, because only the BragTag is read.
 */
export function parseListingParam(param: string): ParsedListingParam {
  const value = param.trim()
  if (!value) return {}

  if (/^\d+$/.test(value)) return { id: Number(value) }

  const trailing = TRAILING_BRAG_TAG.exec(value) ?? BARE_BRAG_TAG.exec(value)
  if (trailing) return { bragTag: normaliseBragTag(trailing[1]) }

  // A slug with the tag somewhere else in it, which a hand-edited or
  // third-party link can produce.
  const loose = BRAG_TAG_PATTERN.exec(value)
  if (loose) return { bragTag: normaliseBragTag(loose[0]) }

  return {}
}
