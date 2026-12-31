/** Site constants (values). User-visible text lives in messages/fa/common.json. */
export const siteConfig = {
  defaultLocale: 'fa',
  locales: ['fa'],
  /** Text direction per locale; the root layout sets <html dir>. */
  direction: { fa: 'rtl' },
  /** Latin wordmark shown on the domain rail (public pages, xl and up). */
  domainLabel: 'tadaaee',
  timeZone: 'Asia/Tehran',
  authorSlug: 'alireza-khosravani',
  themeColor: '#F2EDE1',
  brandColor: '#245B5A',
  sitemapMaxPages: 900,
  defaultPageSize: 12,
  maxPageSize: 50,
  landing: { newestLimit: 5, popularLimit: 5, ctaType: 'ravi' },
  relatedLimit: 4,
  feedLimit: 30,
  searchMinLength: 2,
} as const

export type Locale = (typeof siteConfig.locales)[number]
