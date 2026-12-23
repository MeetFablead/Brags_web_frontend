import {
  Briefcase,
  Building2,
  Car,
  GraduationCap,
  HandHeart,
  Heart,
  HeartPulse,
  Landmark,
  LayoutGrid,
  PawPrint,
  Plane,
  ShoppingBag,
  TabletSmartphone,
  Tag,
  Ticket,
  UtensilsCrossed,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

export interface CategoryIconStyle {
  Icon: LucideIcon
  /**
   * Complete Tailwind classes for the icon chip. Written out in full so the
   * scanner can see them — never build these strings dynamically.
   */
  chipClass: string
}

/**
 * Artwork for the top-level categories.
 *
 * The API returns the same WooCommerce placeholder image for every category,
 * so tiles are drawn from this local set instead, keyed by the API's slug.
 * Remove an entry once that category has real artwork in the Admin Panel.
 */
const ICONS: Record<string, CategoryIconStyle> = {
  'physical-products': { Icon: ShoppingBag, chipClass: 'bg-blue-50 text-blue-600' },
  'digital-products': { Icon: TabletSmartphone, chipClass: 'bg-purple-50 text-purple-600' },
  'houses-property': { Icon: Building2, chipClass: 'bg-sky-50 text-sky-600' },
  'cars-vehicles': { Icon: Car, chipClass: 'bg-indigo-50 text-indigo-600' },
  'travel-experiences': { Icon: Plane, chipClass: 'bg-violet-50 text-violet-600' },
  'financial-professional-services': {
    Icon: Landmark,
    chipClass: 'bg-emerald-50 text-emerald-600',
  },
  'education-online-learning': { Icon: GraduationCap, chipClass: 'bg-orange-50 text-orange-600' },
  'health-wellness-services': { Icon: HeartPulse, chipClass: 'bg-rose-50 text-rose-600' },
  'pets-animals': { Icon: PawPrint, chipClass: 'bg-amber-50 text-amber-600' },
  'dating-social-platforms': { Icon: Heart, chipClass: 'bg-pink-50 text-pink-600' },
  'jobs-careers': { Icon: Briefcase, chipClass: 'bg-slate-100 text-slate-600' },
  'food-drink': { Icon: UtensilsCrossed, chipClass: 'bg-red-50 text-red-600' },
  'events-entertainment': { Icon: Ticket, chipClass: 'bg-fuchsia-50 text-fuchsia-600' },
  services: { Icon: Wrench, chipClass: 'bg-teal-50 text-teal-600' },
  'charity-community': { Icon: HandHeart, chipClass: 'bg-lime-50 text-lime-700' },
}

/** The "More" tile that closes the row. */
export const MORE_ICON: CategoryIconStyle = {
  Icon: LayoutGrid,
  chipClass: 'bg-slate-100 text-slate-500',
}

const FALLBACK: CategoryIconStyle = { Icon: Tag, chipClass: 'bg-slate-100 text-slate-500' }

/** Icon and colours for a category, falling back to a neutral tag glyph. */
export function categoryIcon(slug: string): CategoryIconStyle {
  return ICONS[slug] ?? FALLBACK
}
