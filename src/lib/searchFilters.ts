export interface SearchFilters {
  category: string
  minPrice: string
  maxPrice: string
  shnouponsOnly: boolean
  /** Category-specific filter (e.g. Property bedrooms, Vehicle fuel, Job type). */
  attribute: string
}

export const emptyFilters: SearchFilters = {
  category: 'All categories',
  minPrice: '',
  maxPrice: '',
  shnouponsOnly: false,
  attribute: '',
}
