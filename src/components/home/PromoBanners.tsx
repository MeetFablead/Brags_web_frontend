import { ArrowRight } from 'lucide-react'
import { FaBullhorn, FaShieldHalved } from 'react-icons/fa6'
import { Link } from 'react-router-dom'
import { useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import { selectHomepageContent } from '@/store/cmsSlice'

const DEFAULT_PROMOS = [
  {
    key: 'for_businesses' as const,
    icon: FaBullhorn,
    eyebrow: 'For businesses',
    title: 'List your business on Brags',
    body: 'One membership. Reach customers searching locally, nationally and worldwide.',
    cta: 'Get started',
    to: '/register',
    tone: 'navy' as const,
    guestOnly: false,
  },
  {
    key: 'free_to_join' as const,
    icon: FaShieldHalved,
    eyebrow: 'Free to join',
    title: 'Shop with a free account',
    body: 'Unlock exclusive codes, save discoveries and keep your Wishlist in one place.',
    cta: 'Create account',
    to: '/register',
    tone: 'tile' as const,
    guestOnly: true,
  },
]

export function PromoBanners() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const cmsPromos = useAppSelector(selectHomepageContent)?.sections?.promo_banners

  const promos = DEFAULT_PROMOS.filter((item) => {
    if (item.guestOnly && isAuthenticated) return false
    const cms = cmsPromos?.[item.key]
    if (cms?.visible === false) return false
    return true
  }).map((item) => {
    const cms = cmsPromos?.[item.key]
    return {
      key: item.key,
      icon: item.icon,
      tone: item.tone,
      eyebrow: cms?.title?.trim() || item.eyebrow,
      title: cms?.subtitle?.trim() || item.title,
      body: cms?.description?.trim() || item.body,
      cta: cms?.cta_label?.trim() || item.cta,
      to: cms?.cta_url?.trim() || item.to,
      imageUrl: cms?.image_url?.trim() || undefined,
      imageAlt: cms?.image_alt?.trim() || cms?.subtitle?.trim() || item.title,
    }
  })

  if (promos.length === 0) return null

  return (
    <section
      aria-label="Promotions"
      className={`grid gap-4 ${promos.length > 1 ? 'lg:grid-cols-2' : ''}`}
    >
      {promos.map(({ key, icon: Icon, eyebrow, title, body, cta, to, tone, imageUrl, imageAlt }) => {
        const dark = tone === 'navy'

        return (
          <article
            key={key}
            className={`flex flex-col overflow-hidden rounded-xl sm:flex-row sm:items-stretch ${
              dark ? 'bg-navy-700 text-white' : 'bg-tile text-slate-900'
            }`}
          >
            {imageUrl && (
              <img
                src={imageUrl}
                alt={imageAlt}
                loading="lazy"
                className="h-36 w-full shrink-0 object-cover sm:h-auto sm:w-36"
              />
            )}

            <div className="flex flex-1 flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
              {!imageUrl && (
                <span
                  className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${
                    dark ? 'bg-white/15 text-white' : 'text-accent-500 bg-white'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              )}

              <div className="w-full min-w-0 flex-1">
                <p
                  className={`text-[10px] font-bold tracking-wider uppercase ${
                    dark ? 'text-accent-400' : 'text-accent-600'
                  }`}
                >
                  {eyebrow}
                </p>
                <h3 className="mt-1 text-base font-extrabold">{title}</h3>
                <p className={`mt-1 text-[12px] ${dark ? 'text-white/80' : 'text-slate-600'}`}>
                  {body}
                </p>
              </div>

              <Link
                to={to}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-bold transition ${
                  dark
                    ? 'text-navy-900 bg-white hover:bg-slate-100'
                    : 'bg-accent-500 hover:bg-accent-600 text-white'
                }`}
              >
                {cta}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        )
      })}
    </section>
  )
}
