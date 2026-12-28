import type { BusinessSummary, Listing } from '@/types/catalogue'
import type { IconType } from 'react-icons'
import {
  FaHeadphones,
  FaHouse,
  FaPlane,
  FaScrewdriverWrench,
  FaShirt,
  FaStore,
  FaTableCellsLarge,
  FaTicket,
  FaUtensils,
} from 'react-icons/fa6'

/** Static UI fixtures for the homepage. Nothing here is fetched. */

const photo = (id: string, w = 600, h = 400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`

export const navLinks: { label: string; to: string }[] = [
  // Temporarily hidden — these three sections are not ready yet.
  // Uncomment to restore them to the header navigation.
  // { label: 'Products', to: '/browse/products' },
  // { label: 'Services', to: '/browse/services' },
  // { label: 'Experiences', to: '/browse/experiences' },
  { label: 'Local Businesses', to: '/businesses' },
  { label: 'Shnoupons', to: '/shnoupons' },
  { label: 'Our Story', to: '/our-story' },
  { label: 'The Daily Brag', to: '/daily-brag' },
  { label: 'Help', to: '/help' },
]

export interface CategoryTile {
  name: string
  icon: IconType
  /**
   * Icon colour sampled from the supplied design. Written as a complete
   * literal class so Tailwind's scanner can see it — never build these
   * strings dynamically.
   */
  colour: string
  /** Shown in the All Categories menu (brief §04). */
  subcategories: string[]
}

export const categoryTiles: CategoryTile[] = [
  {
    name: 'Technology',
    icon: FaHeadphones,
    colour: 'text-[#1b3a5c]',
    subcategories: ['Audio', 'Computing', 'Phones & Tablets', 'Gaming', 'TV & Home Cinema'],
  },
  {
    name: 'Fashion',
    icon: FaShirt,
    colour: 'text-[#4a9fe0]',
    subcategories: ['Womenswear', 'Menswear', 'Footwear', 'Accessories', 'Jewellery'],
  },
  {
    name: 'Home & Garden',
    icon: FaHouse,
    colour: 'text-[#2fa84f]',
    subcategories: ['Furniture', 'Kitchen', 'Lighting', 'Garden', 'DIY & Tools'],
  },
  {
    name: 'Services',
    icon: FaScrewdriverWrench,
    colour: 'text-[#4a5568]',
    subcategories: ['Trades', 'Cleaning', 'Legal', 'Accounting', 'Marketing'],
  },
  {
    name: 'Travel',
    icon: FaPlane,
    colour: 'text-[#2b8ae0]',
    subcategories: ['Hotels', 'Cottages', 'Tours', 'Flights', 'Car Hire'],
  },
  {
    name: 'Experiences',
    icon: FaTicket,
    colour: 'text-[#f0a330]',
    subcategories: ['Days Out', 'Classes', 'Events', 'Activities', 'Gift Experiences'],
  },
  {
    name: 'Food & Drink',
    icon: FaUtensils,
    colour: 'text-[#2b7fd4]',
    subcategories: ['Restaurants', 'Takeaway', 'Cafés', 'Fresh Produce', 'Drinks'],
  },
  {
    name: 'Local Businesses',
    icon: FaStore,
    colour: 'text-[#2fa84f]',
    subcategories: ['Health & Beauty', 'Pets', 'Automotive', 'Fitness', 'Childcare'],
  },
  {
    name: 'More',
    icon: FaTableCellsLarge,
    colour: 'text-[#1f3a5f]',
    subcategories: ['Business Supplies', 'Education', 'Charity', 'Weddings', 'View all'],
  },
]

export const heroImages = {
  headphones: photo('1505740420928-5e560c06d30e', 900, 600),
  coast: photo('1507525428034-b723cf961d3e', 500, 600),
  food: photo('1546069901-ba9599a7e63c', 500, 600),
}

export interface ShnouponCardData {
  id: string
  discount: string
  title: string
  businessName: string
  imageUrl: string
}

export const latestShnoupons: ShnouponCardData[] = [
  {
    id: 'sn-1',
    discount: '20% OFF',
    title: '20% off headphones',
    businessName: 'TechWorld',
    imageUrl: photo('1505740420928-5e560c06d30e', 600, 400),
  },
  {
    id: 'sn-2',
    discount: '15% OFF',
    title: '15% off your stay',
    businessName: 'Riverside Hotel',
    imageUrl: photo('1568605114967-8130f3a36994', 600, 400),
  },
  {
    id: 'sn-3',
    discount: '£10 OFF',
    title: '£10 off monthly membership',
    businessName: 'FitZone Gym',
    imageUrl: photo('1534438327276-14e5300c3a48', 600, 400),
  },
  {
    id: 'sn-4',
    discount: '25% OFF',
    title: '25% off food & drink',
    businessName: 'The Olive Bistro',
    imageUrl: photo('1513104890138-7c749659a591', 600, 400),
  },
]

/* ------------------------------------------------------------------ *
 * Lower homepage sections
 * ------------------------------------------------------------------ */

export const featuredProducts: Listing[] = [
  {
    id: 'f-1',
    title: 'Handmade Oak Dining Table',
    businessName: 'Nottingham Woodworks',
    price: 640,
    priceMode: 'from',
    currency: 'GBP',
    imageUrl: photo('1538688525198-9b88f6f53126'),
    hasVideo: false,
    source: 'business',
    cta: 'shop',
    offer: '10% off',
  },
  {
    id: 'f-2',
    title: 'Wedding Photography — Full Day',
    businessName: 'Rosewood Studio',
    priceMode: 'on-application',
    currency: 'GBP',
    imageUrl: photo('1519741497674-611481863552'),
    hasVideo: true,
    source: 'business',
    cta: 'enquire',
  },
  {
    id: 'f-3',
    title: 'Highland Lodge — Two Nights',
    businessName: 'Cairn Escapes',
    price: 310,
    priceMode: 'from',
    currency: 'GBP',
    imageUrl: photo('1506905925346-21bda4d32df4'),
    hasVideo: false,
    source: 'business',
    cta: 'book',
  },
  {
    id: 'f-4',
    title: 'Artisan Coffee Subscription',
    businessName: 'Bean & Bramble',
    price: 24,
    priceMode: 'fixed',
    currency: 'GBP',
    imageUrl: photo('1495474472287-4d71bcdd2085'),
    hasVideo: true,
    source: 'business',
    cta: 'shop',
    offer: 'New',
  },
  {
    id: 'f-5',
    title: 'Garden Furniture Set',
    businessName: 'Outdoor Living Co.',
    price: 189,
    priceMode: 'fixed',
    currency: 'GBP',
    imageUrl: photo('1600210492486-724fe5c67fb0'),
    hasVideo: false,
    source: 'business',
    cta: 'shop',
  },
  {
    id: 'f-6',
    title: 'Family Activity Day Pass',
    businessName: 'Riverside Adventure',
    price: 45,
    priceMode: 'from',
    currency: 'GBP',
    imageUrl: photo('1530549387789-4c1017266635'),
    hasVideo: true,
    source: 'business',
    cta: 'book',
  },
]

export const recentlyViewed: Listing[] = [
  {
    id: 'r-1',
    title: 'Leather Weekend Bag',
    businessName: 'Marlow Leather',
    price: 155,
    priceMode: 'fixed',
    currency: 'GBP',
    imageUrl: photo('1553062407-98eeb64c6a62'),
    hasVideo: false,
    source: 'business',
    cta: 'shop',
  },
  {
    id: 'r-2',
    title: 'Ceramic Plant Pots',
    businessName: 'Clay & Co.',
    price: 28,
    priceMode: 'from',
    currency: 'GBP',
    imageUrl: photo('1485955900006-10f4d324d411'),
    hasVideo: false,
    source: 'business',
    cta: 'shop',
  },
  {
    id: 'r-3',
    title: 'Independent Coffee Roastery',
    businessName: 'Peak Roasters',
    priceMode: 'hidden',
    subLabel: 'Official website',
    currency: 'GBP',
    imageUrl: photo('1559056199-641a0ac8b55e'),
    hasVideo: false,
    source: 'web-card',
    cta: 'website',
  },
  {
    id: 'r-4',
    title: 'Vintage Record Player',
    businessName: 'Soundwave Retro',
    price: 219,
    priceMode: 'fixed',
    currency: 'GBP',
    imageUrl: photo('1545454675-3531b543be5d'),
    hasVideo: true,
    source: 'business',
    cta: 'shop',
  },
  {
    id: 'r-5',
    title: 'Street Food Market Tour',
    businessName: 'Taste Trails',
    price: 35,
    priceMode: 'fixed',
    currency: 'GBP',
    imageUrl: photo('1555939594-58d7cb561ad1'),
    hasVideo: true,
    source: 'business',
    cta: 'book',
  },
  {
    id: 'r-6',
    title: 'Bespoke Kitchen Design',
    businessName: 'Harrow Interiors',
    priceMode: 'on-application',
    currency: 'GBP',
    imageUrl: photo('1556911220-bff31c812dba'),
    hasVideo: false,
    source: 'business',
    cta: 'enquire',
  },
]

export const localBusinesses: BusinessSummary[] = [
  {
    id: 'b-1',
    name: 'Peak Roasters',
    categoryLabel: 'Coffee & Roastery',
    location: 'Nottingham',
    logoUrl: photo('1559056199-641a0ac8b55e', 200, 200),
    listingCount: 24,
  },
  {
    id: 'b-2',
    name: 'Rosewood Studio',
    categoryLabel: 'Photography',
    location: 'Derby',
    logoUrl: photo('1519741497674-611481863552', 200, 200),
    listingCount: 11,
  },
  {
    id: 'b-3',
    name: 'Marlow Leather',
    categoryLabel: 'Accessories',
    location: 'Leicester',
    logoUrl: photo('1553062407-98eeb64c6a62', 200, 200),
    listingCount: 38,
  },
  {
    id: 'b-4',
    name: 'Harrow Interiors',
    categoryLabel: 'Interior Design',
    location: 'Nottingham',
    logoUrl: photo('1556911220-bff31c812dba', 200, 200),
    listingCount: 16,
  },
  {
    id: 'b-5',
    name: 'Riverside Adventure',
    categoryLabel: 'Days Out',
    location: 'Matlock',
    logoUrl: photo('1530549387789-4c1017266635', 200, 200),
    listingCount: 9,
  },
  {
    id: 'b-6',
    name: 'Clay & Co.',
    categoryLabel: 'Homeware',
    location: 'Sheffield',
    logoUrl: photo('1485955900006-10f4d324d411', 200, 200),
    listingCount: 42,
  },
]

/** Geographic scopes offered by the search panel (brief §05). UK is default. */
export const searchLocations = ['Near Me', 'By Radius', 'UK-Wide', 'Worldwide']

/** The three result cards from the supplied search-results design. */
export const searchResults: Listing[] = [
  {
    id: 'sr-1',
    title: 'Wireless Headphones',
    businessName: 'TechWorld',
    price: 89.99,
    priceMode: 'fixed',
    currency: 'GBP',
    imageUrl: photo('1505740420928-5e560c06d30e', 600, 600),
    hasVideo: true,
    source: 'business',
    cta: 'shop',
    offer: '20% off',
  },
  {
    id: 'sr-2',
    title: 'Noise Cancelling Headphones',
    businessName: 'AudioPro',
    price: 129.99,
    priceMode: 'fixed',
    currency: 'GBP',
    imageUrl: photo('1583394838336-acd977736f90', 600, 600),
    hasVideo: true,
    source: 'business',
    cta: 'shop',
  },
  {
    id: 'sr-3',
    title: 'Premium Headphones',
    businessName: 'AudioPro',
    priceMode: 'hidden',
    subLabel: 'Official website',
    currency: 'GBP',
    imageUrl: photo('1506905925346-21bda4d32df4', 600, 600),
    hasVideo: true,
    source: 'web-card',
    cta: 'website',
  },
]

/**
 * AI Search returns at most three external web cards alongside registered
 * business results, and they must stay visually distinguishable (brief §08).
 */
export const webCards: Listing[] = [
  {
    id: 'wc-1',
    title: 'Premium Headphones',
    businessName: 'AudioPro',
    priceMode: 'hidden',
    subLabel: 'Official website',
    currency: 'GBP',
    imageUrl: photo('1506905925346-21bda4d32df4', 600, 600),
    hasVideo: false,
    source: 'web-card',
    cta: 'website',
  },
  {
    id: 'wc-2',
    title: 'Studio Monitor Headphones',
    businessName: 'Soundhaus',
    priceMode: 'hidden',
    subLabel: 'Official website',
    currency: 'GBP',
    imageUrl: photo('1484704849700-f032a568e944', 600, 600),
    hasVideo: false,
    source: 'web-card',
    cta: 'website',
  },
  {
    id: 'wc-3',
    title: 'Refurbished Audio Specialists',
    businessName: 'ReTone UK',
    priceMode: 'hidden',
    subLabel: 'Official website',
    currency: 'GBP',
    imageUrl: photo('1545454675-3531b543be5d', 600, 600),
    hasVideo: false,
    source: 'web-card',
    cta: 'website',
  },
]

/** Shown on an empty search result, per the client's screens spec. */
export const suggestedSearches = [
  'Wireless headphones',
  'Wedding photographer near me',
  'Weekend break under £300',
  'Independent coffee roasters',
  'Garden furniture',
  'Family days out',
]

/** Every listing fixture, used by the category and browse pages. */
export const allListings: Listing[] = [...searchResults, ...featuredProducts, ...recentlyViewed]

/** Deterministic slice of the pool, so each category page looks distinct. */
export function listingsFor(key: string, count = 10): Listing[] {
  const offset = [...key].reduce((sum, char) => sum + char.charCodeAt(0), 0) % allListings.length
  return Array.from({ length: Math.min(count, allListings.length) }, (_, index) => {
    const listing = allListings[(offset + index) % allListings.length]
    return { ...listing, id: `${key}-${listing.id}` }
  })
}
