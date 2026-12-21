export interface LegalSection {
  heading: string
  body: string[]
}

export interface LegalDocument {
  slug: string
  title: string
  summary: string
  updated: string
  sections: LegalSection[]
}

/**
 * Placeholder legal copy for the three policy pages the client's spec lists
 * (website and app stores). Replace with the approved wording before launch.
 */
export const legalDocuments: Record<string, LegalDocument> = {
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    summary: 'What we collect, why we collect it and the choices you have.',
    updated: '1 December 2025',
    sections: [
      {
        heading: 'Who we are',
        body: [
          'Brags is a discovery platform operated in the United Kingdom. We help you find products, services, experiences and businesses. We do not sell anything ourselves — purchases, bookings and enquiries are completed on the business’s own website.',
        ],
      },
      {
        heading: 'What we collect',
        body: [
          'Account details you give us: your name and email address, and your password if you choose to set one.',
          'Activity on Brags: the searches you run, listings you view, and the items you save to your Wishlist, Basket and Purchased Items.',
          'Location you choose: Near Me, a radius, UK-wide or worldwide. We use it only to order your results.',
          'Technical data: device type, browser and approximate region, used to keep the service secure and working.',
        ],
      },
      {
        heading: 'How we use it',
        body: [
          'To run your account and keep your Wishlist, Basket and history in sync across the website and the apps.',
          'To return relevant search results, including AI Search suggestions and external web cards.',
          'To send the notifications you have switched on. You can change these at any time in Notifications.',
        ],
      },
      {
        heading: 'Sharing',
        body: [
          'We do not sell your personal data. When you follow a link to a business, that business’s own privacy policy applies from the moment you leave Brags.',
          'We use service providers for hosting, email delivery and analytics; they act on our instructions only.',
        ],
      },
      {
        heading: 'Your rights',
        body: [
          'You can access, correct, export or delete your data. Delete Account is in your Account settings and removes your Brags and Shnoup account.',
          'To raise a concern, contact us through the Help centre. You can also complain to the Information Commissioner’s Office.',
        ],
      },
    ],
  },
  terms: {
    slug: 'terms',
    title: 'Terms of Service',
    summary: 'The agreement between you and Brags when you use the platform.',
    updated: '1 December 2025',
    sections: [
      {
        heading: 'Using Brags',
        body: [
          'You may search and browse Brags as a guest. A free account is needed to reveal Shnoupon codes, save items and keep a Wishlist, Basket and Purchased Items history.',
          'You must be 18 or over to hold an account, and you are responsible for keeping your sign-in secure.',
        ],
      },
      {
        heading: 'What Brags is, and is not',
        body: [
          'Brags is a discovery platform. We do not sell, ship, deliver or take payment for any listing. Every transaction is between you and the business, on that business’s own website and under its own terms.',
          'Listings and offers are supplied by registered businesses, or discovered on the open web and shown as external web cards. We check what we reasonably can, but we cannot guarantee price, stock or availability.',
        ],
      },
      {
        heading: 'Your Basket',
        body: [
          'Items stay in your Basket for 60 minutes. After that they move to your Wishlist automatically so nothing is lost. A Basket is a shortlist, not an order, and holds no stock.',
        ],
      },
      {
        heading: 'Shnoupons',
        body: [
          'Shnoupon codes are issued by businesses, not by Brags. The business sets the terms, the expiry and whether a code can be combined with other offers.',
        ],
      },
      {
        heading: 'Acceptable use and reporting',
        body: [
          'Do not misuse the platform, scrape it or attempt to disrupt it. Every listing and business profile carries a report action; reported content is reviewed by our moderation team.',
        ],
      },
      {
        heading: 'Changes and liability',
        body: [
          'We may change these terms; material changes will be notified in the app and on the website. Nothing here limits liability that cannot be limited under UK law.',
        ],
      },
    ],
  },
  cookies: {
    slug: 'cookies',
    title: 'Cookie Policy',
    summary: 'The cookies and similar technologies Brags uses, and how to control them.',
    updated: '1 December 2025',
    sections: [
      {
        heading: 'Why we use cookies',
        body: [
          'Cookies are small files stored by your browser. We use them to keep you signed in, remember your chosen location, and understand which parts of Brags are useful.',
        ],
      },
      {
        heading: 'Strictly necessary',
        body: [
          'These keep your session, your Basket and your security protections working. They cannot be switched off from within Brags.',
        ],
      },
      {
        heading: 'Preferences',
        body: [
          'These remember your default location, your search mode (AI or Classic) and your notification choices.',
        ],
      },
      {
        heading: 'Analytics',
        body: [
          'These tell us, in aggregate, which searches and categories are used most, so we can improve results. They never identify you to a business.',
        ],
      },
      {
        heading: 'Managing cookies',
        body: [
          'You can clear or block cookies in your browser settings. Blocking strictly necessary cookies will stop sign-in and the Basket from working.',
        ],
      },
    ],
  },
}
