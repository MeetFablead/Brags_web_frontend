import type { FooterColumn } from '@/api/cms'
import bragsLogoWhite from '@/assets/brags-logo-white.png'
import { useAppSelector } from '@/store'
import { selectSiteConfig } from '@/store/cmsSlice'
import { isBroadLocation, selectSelectedLocation } from '@/store/locationSlice'
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6'
import { Link } from 'react-router-dom'

const CURRENT_YEAR = new Date().getFullYear()

const FOOTER_COLUMNS = [
  {
    heading: 'Discover',
    links: [
      { label: 'All categories', to: '/categories' },
      { label: 'Products', to: '/browse/products' },
      { label: 'Services', to: '/browse/services' },
      { label: 'Experiences', to: '/browse/experiences' },
      { label: 'Local businesses', to: '/businesses' },
      { label: 'Shnoupons', to: '/shnoupons' },
      { label: 'BragDrop', to: '/brag-drop' },
      { label: 'Explore Shnoup', to: '/explore-shnoup' },
      { label: 'Our Story', to: '/our-story' },
      { label: 'The Daily Brag', to: '/daily-brag' },
    ],
  },
  {
    heading: 'Help',
    links: [
      { label: 'Help centre', to: '/help' },
      { label: 'Contact us', to: '/help' },
      { label: 'FAQs', to: '/help' },
      { label: 'Report content', to: '/help' },
      { label: 'Your account', to: '/account' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Terms of Service', to: '/terms' },
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Cookie Policy', to: '/cookies' },
      { label: 'Accessibility', to: '/help' },
      { label: 'Modern slavery', to: '/help' },
    ],
  },
]

/**
 * Seller-facing columns are dropped from the consumer footer: listing a
 * business, pricing and the Business Centre login belong to the Business
 * Centre, not to a shopper's view of Brags. The CMS still serves the column
 * (it is shared with other surfaces), so it is filtered here rather than
 * removed upstream.
 */
function isBusinessColumn(heading: string): boolean {
  return /business/i.test(heading)
}

const SOCIALS = [
  { key: 'facebook', icon: FaFacebookF, label: 'Facebook' },
  { key: 'twitter', icon: FaXTwitter, label: 'X' },
  { key: 'instagram', icon: FaInstagram, label: 'Instagram' },
  { key: 'tiktok', icon: FaTiktok, label: 'TikTok' },
  { key: 'youtube', icon: FaYoutube, label: 'YouTube' },
  { key: 'linkedin', icon: FaLinkedinIn, label: 'LinkedIn' },
]

export function Footer() {
  const siteConfig = useAppSelector(selectSiteConfig)
  const selectedLocation = useAppSelector(selectSelectedLocation)
  const broadLocation = isBroadLocation(selectedLocation)

  const columns: FooterColumn[] = (
    siteConfig?.footer_columns?.length ? siteConfig.footer_columns : FOOTER_COLUMNS
  ).filter((column) => !isBusinessColumn(column.heading))

  const socials = siteConfig?.social_links
    ? SOCIALS.filter(({ key }) => Boolean(siteConfig.social_links?.[key])).map((item) => ({
        ...item,
        href: siteConfig.social_links?.[item.key] ?? '#',
      }))
    : SOCIALS.slice(0, 4).map((item) => ({ ...item, href: '#' }))

  return (
    <footer className="bg-navy-800 mt-10 text-white">
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid gap-x-6 gap-y-8 md:gap-8 lg:flex lg:items-start lg:gap-10">
          <div className="flex flex-col items-center text-center lg:w-[300px] lg:shrink-0 lg:items-start lg:text-left">
            <Link to="/" className="block w-fit">
              <img src={bragsLogoWhite} alt="Brags" className="h-6 w-auto" />
            </Link>
            <p className="mt-3 max-w-sm text-[12px] leading-relaxed text-white/70">
              {siteConfig?.tagline ??
                'Find anything. Anywhere. Discover products, services, experiences and businesses locally, nationally and worldwide.'}
            </p>

            <ul className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start">
              {socials.map(({ icon: Icon, label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={href !== '#' ? '_blank' : undefined}
                    rel={href !== '#' ? 'noopener noreferrer' : undefined}
                    aria-label={label}
                    className="hover:bg-accent-500 grid h-8 w-8 place-items-center rounded-full bg-white/10 transition"
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/*
            The link columns share a grid of their own, sized to their content
            rather than stretched across the width: with only three of them,
            equal thirds left cavernous gaps between the headings. They group
            to the right of the logo instead. Two up on a phone, one row from
            tablet width, whatever number of columns the CMS sends.
          */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:auto-cols-max sm:grid-flow-col sm:grid-cols-none sm:gap-x-14 lg:ml-auto lg:gap-x-20">
            {columns.map((column) => (
              <div key={column.heading} className="min-w-0">
                <h3 className="text-[11px] font-bold tracking-wider uppercase">
                  {column.heading}
                </h3>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => {
                    const target = link.url ?? link.to ?? '/'
                    const label =
                      broadLocation &&
                      target === '/businesses' &&
                      /^local businesses$/i.test(link.label.trim())
                        ? link.label.startsWith('Local B')
                          ? 'Explore Businesses'
                          : 'Explore businesses'
                        : link.label
                    return (
                      <li key={link.label}>
                        <Link
                          to={target}
                          className="text-[12px] text-white/70 transition hover:text-white"
                        >
                          {label}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-2 border-t border-white/15 pt-5 text-center md:flex-row md:justify-between md:gap-4 md:text-left">
          <p className="text-[11px] text-white/60">
            {siteConfig?.copyright_text ??
              `© ${CURRENT_YEAR} Brags & Partners Ltd. All rights reserved.`}
          </p>
          <p className="text-[11px] text-white/60">
            {siteConfig?.disclaimer ??
              'Purchases, bookings and enquiries are completed on the business’s own website.'}
          </p>
        </div>
      </div>
    </footer>
  )
}
