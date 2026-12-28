import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { FaBasketShopping, FaClockRotateLeft, FaHeart, FaTag, FaUserCheck } from 'react-icons/fa6'
import { useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import { selectHomepageContent } from '@/store/cmsSlice'

/** Registration benefits, worded as listed in brief §05. */
const BENEFITS = [
  { icon: FaTag, label: 'Exclusive Shnoupons and offers' },
  { icon: FaHeart, label: 'Saved discoveries' },
  { icon: FaBasketShopping, label: 'Shared Wishlist and Basket' },
  { icon: FaClockRotateLeft, label: 'Purchased Items history' },
  { icon: FaUserCheck, label: 'One account across Brags and Shnoup' },
]

/**
 * Accounts are free and registration is never forced — guests can search,
 * browse and visit external sites without one (brief §05).
 */
export function RegistrationPrompt() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const cmsReg = useAppSelector(selectHomepageContent)?.sections?.registration_prompt

  // Signed-in users already have the account this section is selling.
  if (isAuthenticated || cmsReg?.visible === false) return null

  const benefits = cmsReg?.bullets?.length
    ? cmsReg.bullets.map((label, i) => ({
        icon: BENEFITS[i]?.icon ?? FaTag,
        label,
      }))
    : BENEFITS

  const hasImage = Boolean(cmsReg?.image_url?.trim())

  return (
    <section aria-labelledby="register" className="bg-tile overflow-hidden rounded-xl">
      <div className="flex flex-col lg:flex-row lg:items-stretch">
        {hasImage && (
          <img
            src={cmsReg!.image_url!}
            alt={cmsReg?.image_alt?.trim() || cmsReg?.title || 'Brags account'}
            loading="lazy"
            className="h-44 w-full shrink-0 object-cover lg:h-auto lg:w-56"
          />
        )}

        <div className="flex flex-1 flex-col gap-5 px-5 py-6 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="min-w-0 flex-1">
            <h2 id="register" className="text-navy-800 text-xl font-extrabold">
              {cmsReg?.title ?? 'Enjoy a better shopping experience.'}
            </h2>
            <p className="mt-1 text-[13px] text-slate-600">
              {cmsReg?.subtitle ??
                'Creating an account is free, and you can keep browsing as a guest whenever you like.'}
            </p>

            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2.5">
              {benefits.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2">
                  <span className="text-accent-500 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white">
                    <Icon className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span className="text-[12.5px] font-medium text-slate-700">{label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:w-48 lg:flex-col">
            <Link
              to={cmsReg?.primary_cta_url?.trim() || '/register'}
              className="bg-accent-500 hover:bg-accent-600 flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[13px] font-bold text-white transition"
            >
              {cmsReg?.primary_cta_label?.trim() || 'Create free account'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={cmsReg?.secondary_cta_url?.trim() || '/signin'}
              className="text-navy-800 hover:border-accent-400 rounded-full border border-slate-300 bg-white px-6 py-2.5 text-center text-[13px] font-semibold transition"
            >
              {cmsReg?.secondary_cta_label?.trim() || 'Sign in'}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
