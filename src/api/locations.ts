import { apiClient } from '@/api/client'

/** A geocoded place. */
export interface ResolvedLocation {
  /** Full geocoder string, e.g. "SW1A 1AA, City of Westminster, ... United Kingdom". */
  display_name: string
  postcode: string
  city: string
  country: string
  /** ISO 3166-1 alpha-2, e.g. "GB". */
  country_code: string
  /** `null` for the unbounded scopes, which have no centre to measure from. */
  lat: number | null
  lng: number | null
  /** Whether Brags serves this place. `false` means no local results. */
  is_served: boolean
}

export interface LocationsResolveResponse {
  status?: 'success' | 'error'
  /** `location_not_found` or `missing_location` on failure. */
  code?: string
  message?: string
  data?: ResolvedLocation
}

/**
 * A postcode, a free-text place, or a coordinate pair. The server needs one.
 *
 * `location` also accepts the unbounded scopes `UK-Wide` and `Worldwide`,
 * which resolve with `is_served: true` and a null `lat`/`lng`.
 */
export type ResolveLocationParams =
  | { postcode: string }
  | { location: string }
  | { lat: number; lng: number }

/**
 * Resolves a postcode or a coordinate pair to a place.
 *
 * Public — no bearer token. Supported methods: `GET, HEAD` (verified; every
 * other verb returns 405, so this is a read despite being requested as DELETE).
 *
 * Postcodes are matched case- and space-insensitively: `sw1a1aa` resolves the
 * same as `SW1A 1AA`. Passing `lat`+`lng` instead performs a reverse geocode,
 * which is how "Use my current location" is served.
 *
 * ⚠ This is a general geocoder, not a postcode validator. Free text resolves
 * to *something* — `postcode=hello` returns a street in Thornaby — so never
 * treat a `success` as confirmation that the user typed a real postcode.
 * Show the returned `display_name` back to them so a wrong match is visible.
 */
export async function resolveLocation(params: ResolveLocationParams, signal?: AbortSignal) {
  const { data } = await apiClient.get<LocationsResolveResponse>('locations/resolve', {
    params,
    signal,
  })
  return data
}

/** A CMS-managed town or city offered in the location picker. */
export interface PopularLocation {
  name: string
  slug: string
  lat: number
  lng: number
}

export interface PopularLocationsData {
  locations: PopularLocation[]
  /** Radius choices, as numbers. Pair with `unit` to label them. */
  radius_options: number[]
  /** `"miles"` on staging. Do not hard-code it — this may become km. */
  unit: string
}

export interface PopularLocationsResponse {
  status?: 'success' | 'error'
  code?: string
  message?: string
  data?: PopularLocationsData
}

/**
 * The picker's towns and radius options. Public — no bearer token.
 *
 * Supported methods: `GET, HEAD` (verified; every other verb returns 405).
 *
 * The list is CMS-managed, so it is deliberately not hard-coded. It contains
 * cities only — the UK-wide and Worldwide scopes are client concerns and are
 * not returned here.
 */
export async function fetchPopularLocations(signal?: AbortSignal) {
  const { data } = await apiClient.get<PopularLocationsResponse>('locations/popular', {
    signal,
  })
  return data
}

/**
 * A short label for a chip or button.
 *
 * `display_name` runs to six comma-separated parts, which does not fit a chip.
 * Prefers the town, then the postcode, then the first segment.
 */
export function shortLocationLabel(location: ResolvedLocation): string {
  if (location.city.trim()) return location.city.trim()
  if (location.postcode.trim()) return location.postcode.trim()
  const [first] = location.display_name.split(',')
  return first?.trim() || location.display_name
}
