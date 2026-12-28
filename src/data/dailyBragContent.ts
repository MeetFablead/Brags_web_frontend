import bragDropBanner from '@/assets/bragdrop-banner.png'
import shopfront from '@/assets/story/brags-shopfront.jpg'

export interface DailyBragComment {
  id: string
  author: string
  body: string
  createdAt: string
  status: 'approved' | 'pending'
}

export interface DailyBragArticle {
  id: string
  slug: string
  title: string
  excerpt: string
  category: string
  publishedAt: string
  readTime: string
  featuredImage: string
  featuredImageAlt: string
  seo: {
    metaTitle: string
    metaDescription: string
  }
  paragraphs: string[]
  internalLinks: { label: string; to: string }[]
  comments: DailyBragComment[]
}

/**
 * Fallback articles until the backend CMS blog API (`cms/daily-brag`) and
 * migrated WordPress posts are connected.
 */
export const dailyBragArticles: DailyBragArticle[] = [
  {
    id: 'after-25-years-brags-is-back',
    slug: 'after-25-years-brags-is-back',
    title: 'After 25 Years… Brags is Back!',
    excerpt:
      'From a family-run Nottingham shop to a modern discovery platform connecting shoppers with brilliant local and independent businesses.',
    category: 'Our Story & News',
    publishedAt: '2026-12-01',
    readTime: '3 min read',
    featuredImage: shopfront,
    featuredImageAlt: 'The original Brags shopfront in Nottingham',
    seo: {
      metaTitle: 'After 25 Years… Brags is Back! | The Daily Brag',
      metaDescription:
        'Discover how Brags grew from a family-run Nottingham shop into a modern discovery platform for products, services, experiences and Shnoupons.',
    },
    paragraphs: [
      'Over 25 years ago, Ian and Wyn ran the original Brags shop in Nottingham — a warm, welcoming local business built on personal service and community pride.',
      'Today, Brags brings that same spirit online, helping consumers discover independent businesses, local services, unique experiences, and exclusive Shnoupons in one place.',
      'Through The Daily Brag, we share stories from independent makers, seasonal buying guides, small-price BragDrop finds, and tips for getting the most out of Brags and Shnoup.',
    ],
    internalLinks: [
      { label: 'Read Our Story', to: '/our-story' },
      { label: 'Explore BragDrop (Under £20)', to: '/brag-drop' },
      { label: 'Browse Latest Shnoupons', to: '/shnoupons' },
    ],
    comments: [],
  },
  {
    id: 'welcome-to-bragdrop-big-finds-small-prices',
    slug: 'welcome-to-bragdrop-big-finds-small-prices',
    title: 'BragDrop: Big Finds, Small Prices Under £20',
    excerpt:
      'How to spot everyday essentials, gifts, and local discoveries priced strictly below £20 across registered Brags businesses.',
    category: 'Shopping Guides',
    publishedAt: '2026-12-10',
    readTime: '2 min read',
    featuredImage: bragDropBanner,
    featuredImageAlt: 'BragDrop — Big Finds. Small Prices.',
    seo: {
      metaTitle: 'BragDrop: Big Finds Under £20 | The Daily Brag',
      metaDescription:
        'Explore curated products and local finds priced under £20 with BragDrop on Brags.',
    },
    paragraphs: [
      'Great discoveries do not need a big price tag. BragDrop automatically gathers published listings from registered businesses priced strictly under £20.',
      'Whenever a business updates a listing price below £20, it appears in BragDrop automatically — making it effortless to browse thoughtful gifts and everyday value.',
    ],
    internalLinks: [
      { label: 'Browse BragDrop', to: '/brag-drop' },
      { label: 'Explore All Categories', to: '/categories' },
    ],
    comments: [],
  },
]
