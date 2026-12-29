import { apiClient } from '@/api/client'

export interface DailyBragCategory {
  id: number
  name: string
  slug: string
}

export interface DailyBragAuthor {
  id: number
  name: string
}

export interface DailyBragArticleSeo {
  meta_title?: string
  meta_description?: string
  og_image?: string
  slug?: string
}

/** One card in the `/daily-brag` index. */
export interface DailyBragArticleSummary {
  id: number
  title: string
  slug: string
  excerpt?: string
  featured_image?: string
  featured_image_alt?: string
  read_time?: string
  status?: string
  /** ISO 8601 with offset. */
  published_at?: string
  views?: number
  category?: DailyBragCategory | null
  author?: DailyBragAuthor | null
  seo?: DailyBragArticleSeo | null
  /** Set when the post was migrated from the old WordPress blog. */
  legacy_wp_url?: string | null
}

/** An approved comment. Pending ones are never returned by the public GET. */
export interface DailyBragComment {
  id: number
  /** `author_name` and `author` carry the same value; either may be absent. */
  author_name?: string
  author?: string
  /** `comment` and `body` carry the same value; either may be absent. */
  comment?: string
  body?: string
  status?: 'approved' | 'pending'
  created_at?: string
}

export interface DailyBragInternalLink {
  id?: number
  title?: string
  label?: string
  slug?: string
  /** `url` and `to` carry the same in-app path; either may be absent. */
  url?: string
  to?: string
}

export interface DailyBragArticleDetail extends DailyBragArticleSummary {
  /** Raw HTML. Prefer `paragraphs` when present — see `DailyBragArticlePage`. */
  content?: string
  paragraphs?: string[]
  internal_links?: DailyBragInternalLink[]
  related?: DailyBragArticleSummary[]
  comments?: DailyBragComment[]
  /**
   * Present instead of an article when the requested slug matched a migrated
   * post's `legacy_wp_url`; the caller must navigate here with `replace: true`.
   */
  redirect_to?: string
}

export interface DailyBragListData {
  items: DailyBragArticleSummary[]
  categories: DailyBragCategory[]
  total: number
  page: number
  per_page: number
  pages: number
  current_page: number
}

interface ApiEnvelope<T> {
  status?: string
  message?: string
  data?: T
}

export interface DailyBragListParams {
  /** Searches title, excerpt and body. */
  q?: string
  /** Category slug, name, or numeric id. */
  category?: string | number
  sort?: 'newest' | 'oldest'
  page?: number
  /** Default 20, max 50. */
  per_page?: number
}

/** Articles for the index, filtered and paged server-side. Public — no token. */
export async function fetchDailyBragArticles(
  params: DailyBragListParams = {},
  signal?: AbortSignal,
) {
  const { data } = await apiClient.get<ApiEnvelope<DailyBragListData>>('cms/daily-brag', {
    params,
    signal,
  })
  return data
}

/**
 * One article by slug. Public — no token.
 *
 * A legacy WordPress slug resolves with HTTP 200 and `data.redirect_to`
 * instead of article fields, so callers must check for it first.
 */
export async function fetchDailyBragArticle(slug: string, signal?: AbortSignal) {
  const { data } = await apiClient.get<ApiEnvelope<DailyBragArticleDetail>>(
    `cms/daily-brag/${encodeURIComponent(slug)}`,
    { signal },
  )
  return data
}

/**
 * Submits a comment for moderation. The bearer token is attached automatically
 * when signed in, but the endpoint also accepts anonymous submissions.
 *
 * The comment is stored as `pending` and stays hidden from the public GET until
 * an administrator approves it, so it must not be rendered as a live comment.
 */
export async function submitDailyBragComment(
  slug: string,
  payload: { author: string; body: string },
  signal?: AbortSignal,
) {
  const { data } = await apiClient.post<ApiEnvelope<DailyBragComment>>(
    `cms/daily-brag/${encodeURIComponent(slug)}/comments`,
    payload,
    { signal },
  )
  return data
}
