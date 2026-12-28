import { apiClient } from '@/api/client'

export interface SiteNavLink {
  label: string
  url?: string
  to?: string
  visible?: boolean
}

export interface FooterColumn {
  heading: string
  links: SiteNavLink[]
}

export interface SiteConfig {
  logo_url?: string
  tagline?: string
  navigation_links?: SiteNavLink[]
  social_links?: Record<string, string>
  footer_columns?: FooterColumn[]
  copyright_text?: string
  disclaimer?: string
  listing_disclaimer?: string
  basket_disclaimer?: string
}

export interface HeroContent {
  visible?: boolean
  headline?: string
  h1_title?: string
  subtitle?: string
  cta_label?: string
  cta_url?: string
  images?: { url: string; alt: string }[]
}

export interface PromoBannerItem {
  id: string
  badge: string
  title: string
  description: string
  cta_label: string
  cta_url: string
  variant?: 'navy' | 'light'
}

export interface HowItWorksStep {
  title: string
  description: string
}

export interface OurStoryBannerContent {
  visible?: boolean
  badge?: string
  title?: string
  description?: string
  cta_label?: string
  cta_url?: string
  /** Empty on staging; the bundled shopfront photograph is the fallback. */
  image_url?: string
  image_alt?: string
}

export interface RegistrationPromptContent {
  title?: string
  subtitle?: string
  perks?: string[]
  primary_cta_label?: string
  secondary_cta_label?: string
}

export interface NewsletterContent {
  title?: string
  subtitle?: string
  placeholder?: string
  cta_label?: string
  consent_text?: string
  unsubscribe_note?: string
  image_url?: string
  image_alt?: string
}

export interface SectionHeadingConfig {
  visible?: boolean
  title?: string
  subtitle?: string
  link_label?: string
  link_url?: string
}

export interface HomepageContent {
  hero?: HeroContent
  sections?: {
    hero_banner?: HeroContent
    section_headings?: {
      latest_shnoupons?: SectionHeadingConfig
      featured_discoveries?: SectionHeadingConfig
      local_businesses?: SectionHeadingConfig
    }
    promo_banners?: {
      for_businesses?: PromoBannerItem & {
        visible?: boolean
        subtitle?: string
        image_url?: string
        image_alt?: string
      }
      free_to_join?: PromoBannerItem & {
        visible?: boolean
        subtitle?: string
        image_url?: string
        image_alt?: string
      }
    }
    how_brags_works?: {
      visible?: boolean
      heading?: string
      subtitle?: string
      steps?: HowItWorksStep[]
    }
    our_story_banner?: OurStoryBannerContent & { visible?: boolean }
    daily_brag_banner?: OurStoryBannerContent & { subtitle?: string; visible?: boolean }
    bragdrop_banner?: OurStoryBannerContent & { subtitle?: string; visible?: boolean }
    registration_prompt?: RegistrationPromptContent & {
      visible?: boolean
      bullets?: string[]
      primary_cta_url?: string
      secondary_cta_url?: string
      image_url?: string
      image_alt?: string
    }
    newsletter_strip?: NewsletterContent & { visible?: boolean; button_label?: string }
  }
  promo_banners?: PromoBannerItem[]
  how_it_works?: {
    heading?: string
    steps?: HowItWorksStep[]
  }
  our_story_banner?: OurStoryBannerContent
  registration_prompt?: RegistrationPromptContent
  newsletter?: NewsletterContent
}

interface ApiEnvelope<T> {
  status?: boolean | string
  success?: boolean
  message?: string
  data?: T
}

export async function getSiteConfig() {
  const { data } = await apiClient.get<ApiEnvelope<SiteConfig>>('cms/site-config')
  return data
}

export async function getHomepageContent() {
  const { data } = await apiClient.get<ApiEnvelope<HomepageContent>>('cms/homepage')
  return data
}

export async function subscribeNewsletterApi(email: string) {
  const { data } = await apiClient.post<ApiEnvelope<{ already_subscribed?: boolean }>>(
    'newsletter/subscribe',
    { email, platform: 'brags', marketing_consent: true },
  )
  return data
}
