import type { ListingDetail } from '@/types/catalogue'

const photo = (id: string, w = 800, h = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`

/** The listing reproduced from the supplied design. */
export const exampleListing: ListingDetail = {
  id: 'sr-1',
  title: 'Wireless Headphones',
  businessName: 'TechWorld',
  businessId: 'b-1',
  price: 89.99,
  priceMode: 'fixed',
  currency: 'GBP',
  discount: '20% OFF',
  discountNote: 'with a Shnoupon',
  assurances: ['In stock', 'Free delivery', '30-day returns'],
  cta: 'shop',
  externalUrl: 'https://example.com/techworld/wireless-headphones',
  categoryLabel: 'Technology › Audio',
  description:
    'Over-ear wireless headphones with active noise cancelling, 40-hour battery life and a fast-charge case. Sold and dispatched by TechWorld — your purchase is completed on their own website.',
  shnoupon: {
    discount: '20% OFF',
    summary: '20% off all headphones until the end of the month',
    code: 'BRAGS20TW',
  },
  gallery: [
    { id: 'g-1', imageUrl: photo('1505740420928-5e560c06d30e') },
    { id: 'g-2', imageUrl: photo('1583394838336-acd977736f90') },
    { id: 'g-3', imageUrl: photo('1484704849700-f032a568e944') },
    { id: 'g-4', imageUrl: photo('1546435770-a3e426bf472b'), isVideo: true },
  ],
}

/** Stand-in lookup until listings come from an API. */
export function getListing(id?: string): ListingDetail {
  return id ? { ...exampleListing, id } : exampleListing
}
