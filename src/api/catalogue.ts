import { apiClient } from '@/api/client'

export interface ApiCategory {
  id: number
  name: string
  slug: string
  parent: number
  description: string | null
  count: number
  image: string | null
  icon: string | null
  interested: boolean
  children: ApiCategory[]
}

export interface CategoriesResponse {
  status?: 'success' | 'error'
  message?: string
  data?: ApiCategory[]
}

/** The customer-facing category tree: top-level categories with nested children. */
export async function fetchCategoryTree() {
  const { data } = await apiClient.get<CategoriesResponse>('customer/categories')
  return data
}

export interface CategoryChild {
  id: number
  name: string
  slug: string
  image: string | null
  icon: string | null
}

/** A brand promoted on a category page. The field set is not yet settled. */
export interface CategoryBrand {
  id: number
  name?: string
  slug?: string
  logo?: string | null
}

export interface CategoryDetail {
  id: number
  name: string
  slug: string
  description: string | null
  image: string | null
  icon: string | null
  video_count: number
  brand_count: number
  children: CategoryChild[]
  brands: CategoryBrand[]
}

export interface CategoryDetailResponse {
  status?: 'success' | 'error'
  message?: string
  data?: CategoryDetail
}

/** One category by numeric id; the endpoint does not accept a slug. */
export async function fetchCategoryById(id: number) {
  const { data } = await apiClient.get<CategoryDetailResponse>(`customer/categories/${id}`)
  return data
}

/** A flat category match, carrying the path to its parent for display. */
export interface CategorySearchResult {
  id: number
  name: string
  parent_id: number
  parent_name: string | null
  /** e.g. "Physical Products > Fashion & Style+" */
  display_name: string
}

export interface CategorySearchResponse {
  status?: 'success' | 'error'
  message?: string
  data?: CategorySearchResult[]
}

export async function searchCategories(query: string, signal?: AbortSignal) {
  const { data } = await apiClient.get<CategorySearchResponse>('customer/categories/search', {
    params: { q: query },
    signal,
  })
  return data
}
