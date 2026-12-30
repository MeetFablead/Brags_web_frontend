import type { FooterColumn } from '@/api/cms'
import bragsLogoWhite from '@/assets/brags-logo-white.png'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  clearNewsletterState,
  selectNewsletterError,
  selectNewsletterStatus,
  selectSiteConfig,
  subscribeNewsletter,
} from '@/store/cmsSlice'
import { isBroadLocation, selectSelectedLocation } from '@/store/locationSlice'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import {
  FaCheck,
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6'
import { Link } from 'react-router-dom'

const CURRENT_YEAR = new Date().getFullYear()

/*
 * Every string below is a fallback only. The CMS (`cms/site-config`) owns the
 * footer: columns, links, socials, the subscribe block and both bottom lines.
 * These defaults keep the footer whole on a cold or failed fetch, and are what
 * the design was signed off with.
 */
const DEFAULT_TAGLINE = 'Discover local businesses, products, services & exclusive Shnoupons.'

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    heading: 'Discover',
    links: [
      { label: 'All Categories', to: '/categories' },
      { label: 'Products', to: '/browse/products' },
      { label: 'Services', to: '/browse/services' },
      { label: 'Experiences', to: '/browse/experiences' },
      { label: 'Explore Businesses', to: '/businesses' },
      { label: 'Latest Shnoupons', to: '/shnoupons' },
      { label: 'Explore Shnoup', to: '/explore-shnoup' },
      { label: 'Our Story', to: '/our-story' },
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

const DEFAULT_NEWSLETTER_HEADING = 'Get Shnoupons'
const DEFAULT_NEWSLETTER_SUBTITLE = 'Subscribe for exclusive local deals'
const DEFAULT_NEWSLETTER_PLACEHOLDER = 'Enter email address'
const DEFAULT_NEWSLETTER_CTA = 'Subscribe'
const DEFAULT_NEWSLETTER_SUCCESS = 'Subscribed! Watch your inbox.'
const DEFAULT_COPYRIGHT = `© ${CURRENT_YEAR} Brags & Partners Ltd. All rights reserved.`
const DEFAULT_DISCLAIMER =
  'Offers and availability are set by individual businesses and may change without notice.'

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

/** Legal sits under the subscribe block in the last column, not beside Help. */
function isLegalColumn(heading: string): boolean {
  return /legal/i.test(heading)
}

const SOCIALS = [
  { key: 'facebook', icon: FaFacebookF, label: 'Facebook' },
  { key: 'twitter', icon: FaXTwitter, label: 'X' },
  { key: 'instagram', icon: FaInstagram, label: 'Instagram' },
  { key: 'tiktok', icon: FaTiktok, label: 'TikTok' },
  { key: 'youtube', icon: FaYoutube, label: 'YouTube' },
  { key: 'linkedin', icon: FaLinkedinIn, label: 'LinkedIn' },
]

/** The steel blue of the logo's bars; the subscribe button picks it up. */
const SUBSCRIBE_BUTTON =
  'inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md bg-[#7fa8c0] px-4 text-[12px] font-semibold text-white transition hover:bg-[#6d97b0] disabled:opacity-60'

const COLUMN_HEADING = 'text-[11px] font-bold tracking-wider text-white uppercase'
const COLUMN_LINK = 'text-[12px] text-white/70 transition hover:text-white'

export function Footer() {
  const dispatch = useAppDispatch()
  const siteConfig = useAppSelector(selectSiteConfig)
  const selectedLocation = useAppSelector(selectSelectedLocation)
  const newsletterStatus = useAppSelector(selectNewsletterStatus)
  const newsletterError = useAppSelector(selectNewsletterError)
  const broadLocation = isBroadLocation(selectedLocation)

  const [email, setEmail] = useState('')
  const isSubscribing = newsletterStatus === 'loading'
  const isSubscribed = newsletterStatus === 'succeeded'

  const allColumns: FooterColumn[] = (
    siteConfig?.footer_columns?.length ? siteConfig.footer_columns : DEFAULT_COLUMNS
  ).filter((column) => !isBusinessColumn(column.heading))

  const linkColumns = allColumns.filter((column) => !isLegalColumn(column.heading))
  const legalColumn = allColumns.find((column) => isLegalColumn(column.heading))

  const newsletter = siteConfig?.footer_newsletter
  const showNewsletter = newsletter?.visible !== false

  const handleSubscribe = async (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || isSubscribing) return
    const result = await dispatch(subscribeNewsletter(trimmed))
    if (subscribeNewsletter.fulfilled.match(result)) setEmail('')
  }

  /*
   * "Local businesses" only reads right while a town is selected. Once the
   * scope widens to a country or the whole world the same link is relabelled,
   * matching the heading the Businesses page itself shows.
   */
  const labelFor = (link: { label: string; url?: string; to?: string }) => {
    const target = link.url ?? link.to ?? '/'
    if (
      broadLocation &&
      target === '/businesses' &&
      /^local businesses$/i.test(link.label.trim())
    ) {
      return link.label.startsWith('Local B') ? 'Explore Businesses' : 'Explore businesses'
    }
    return link.label
  }

  const renderLinks = (column: FooterColumn) => (
    <ul className="mt-3 space-y-2">
      {column.links.map((link) => (
        <li key={`${column.heading}-${link.label}`}>
          <Link to={link.url ?? link.to ?? '/'} className={COLUMN_LINK}>
            {labelFor(link)}
          </Link>
        </li>
      ))}
    </ul>
  )

  return (
    <footer className="bg-navy-800 mt-10 overflow-hidden text-white">
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid gap-x-8 gap-y-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.15fr)]">
          {/* Brand */}
          <div>
            <Link to="/" className="block w-fit">
              <img
                src={siteConfig?.logo_url || bragsLogoWhite}
                alt={siteConfig?.logo_alt || 'Brags'}
                className="h-6 w-auto"
              />
            </Link>
            <p className="mt-3 max-w-[300px] text-[12px] leading-relaxed text-white/70">
              {siteConfig?.tagline?.trim() || DEFAULT_TAGLINE}
            </p>

            <ul className="mt-4 flex flex-wrap gap-2">
              {SOCIALS.filter(
                ({ key }) => !siteConfig?.social_links || siteConfig.social_links[key],
              )
                .map((item) => ({ ...item, href: siteConfig?.social_links?.[item.key] ?? '#' }))
                .map(({ icon: Icon, label, href }) => (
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

          {/* Link columns — however many the CMS sends, Legal excepted. */}
          {linkColumns.map((column) => (
            <div key={column.heading} className="min-w-0">
              <h3 className={COLUMN_HEADING}>{column.heading}</h3>
              {renderLinks(column)}
            </div>
          ))}

          {/* Subscribe, with Legal beneath it */}
          <div className="min-w-0">
            {showNewsletter && (
              <>
                <h3 className={COLUMN_HEADING}>
                  {newsletter?.heading?.trim() || DEFAULT_NEWSLETTER_HEADING}
                </h3>
                <p className="mt-3 text-[12px] text-white/70">
                  {newsletter?.subtitle?.trim() || DEFAULT_NEWSLETTER_SUBTITLE}
                </p>

                <form onSubmit={handleSubscribe} className="mt-3 flex items-center gap-2">
                  <label htmlFor="footer-newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-newsletter-email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      if (newsletterStatus !== 'idle') dispatch(clearNewsletterState())
                    }}
                    placeholder={newsletter?.placeholder?.trim() || DEFAULT_NEWSLETTER_PLACEHOLDER}
                    className="h-9 min-w-0 flex-1 rounded-md border border-white/25 bg-white/5 px-3 text-[12px] text-white outline-none placeholder:text-white/55 focus:border-white/60"
                  />
                  <button type="submit" disabled={isSubscribing} className={SUBSCRIBE_BUTTON}>
                    {isSubscribing && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    )}
                    {isSubscribing
                      ? 'Subscribing...'
                      : newsletter?.cta_label?.trim() || DEFAULT_NEWSLETTER_CTA}
                  </button>
                </form>

                {newsletterError && (
                  <p role="alert" className="mt-2 text-[12px] font-medium text-red-300">
                    {newsletterError}
                  </p>
                )}
                {isSubscribed && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-300">
                    <FaCheck className="h-3 w-3" aria-hidden="true" />
                    {newsletter?.success_text?.trim() || DEFAULT_NEWSLETTER_SUCCESS}
                  </p>
                )}
              </>
            )}

            {legalColumn && (
              <div className={showNewsletter ? 'mt-6' : undefined}>
                <h3 className={COLUMN_HEADING}>{legalColumn.heading}</h3>
                {renderLinks(legalColumn)}
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/15 pt-5 text-[11px] text-white/60 md:flex-row md:items-center md:justify-between">
          <p>{siteConfig?.copyright_text?.trim() || DEFAULT_COPYRIGHT}</p>
          <p>{siteConfig?.disclaimer?.trim() || DEFAULT_DISCLAIMER}</p>
        </div>
      </div>
    </footer>
  )
}
