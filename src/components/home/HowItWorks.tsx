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

      <ol className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        {steps.map(({ icon: Icon, title, body }, index) => (
          <li
            key={title}
            className="relative rounded-xl border border-slate-200 bg-white p-3.5 transition hover:shadow-md sm:p-5"
          >
            <span className="bg-tile text-navy-800 absolute top-3 right-3 grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold sm:top-4 sm:right-4">
              {index + 1}
            </span>

            <span className="bg-tile text-accent-500 mb-2.5 grid h-9 w-9 place-items-center rounded-lg sm:mb-3 sm:h-10 sm:w-10">
              <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
            </span>

            <h3 className="text-[13px] leading-snug font-bold text-slate-900 sm:text-[14px]">
              {title}
            </h3>
            <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600 sm:text-[12px]">
              {body}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
