export interface SearchFilters {
  category: string
  minPrice: string
  maxPrice: string
  shnouponsOnly: boolean
}

export const emptyFilters: SearchFilters = {
  category: 'All categories',
  minPrice: '',
  maxPrice: '',
  shnouponsOnly: false,
}
