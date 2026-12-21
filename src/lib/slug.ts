/** Turn a display name into a URL segment, e.g. "Home & Garden" -> "home-and-garden". */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
