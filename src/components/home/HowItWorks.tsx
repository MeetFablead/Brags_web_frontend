import { SectionHeading } from '@/components/home/SectionHeading'
import { useAppSelector } from '@/store'
import { selectHomepageContent } from '@/store/cmsSlice'
import {
  FaBasketShopping,
  FaHeart,
  FaMagnifyingGlass,
  FaArrowUpRightFromSquare,
} from 'react-icons/fa6'

const STEPS = [
  {
    icon: FaMagnifyingGlass,
    title: 'Search or browse',
    body: 'Ask in plain language or browse categories to find what you need.',
  },
  {
    icon: FaHeart,
    title: 'Save what you like',
    body: 'Keep discoveries in your Wishlist across every device.',
  },
  {
    icon: FaBasketShopping,
    title: 'Add to your Basket',
    body: 'Collect items while you decide. Your Basket is always one tap away.',
  },
  {
    icon: FaArrowUpRightFromSquare,
    title: 'Buy from the business',
    body: 'Purchases, bookings and enquiries happen on the business’s own site.',
  },
]

export function HowItWorks() {
  const cmsHow = useAppSelector(selectHomepageContent)?.sections?.how_brags_works
  if (cmsHow?.visible === false) return null

  const steps = cmsHow?.steps?.length
    ? cmsHow.steps.map((s, i) => ({
        icon: STEPS[i]?.icon ?? FaMagnifyingGlass,
        title: s.title,
        body: s.description,
      }))
    : STEPS

  return (
    <section aria-labelledby="how-it-works">
      <SectionHeading id="how-it-works" title={cmsHow?.heading ?? 'How Brags works'} />

      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ icon: Icon, title, body }, index) => (
          <li
            key={title}
            className="relative rounded-xl border border-slate-200 bg-white p-5 transition hover:shadow-md"
          >
            <span className="bg-tile text-navy-800 absolute top-4 right-4 grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold">
              {index + 1}
            </span>

            <span className="bg-tile text-accent-500 mb-3 grid h-10 w-10 place-items-center rounded-lg">
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>

            <h3 className="text-[14px] font-bold text-slate-900">{title}</h3>
            <p className="mt-1 text-[12px] leading-relaxed text-slate-600">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
