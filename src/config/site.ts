/** Site constants (values). User-visible text lives in messages/fa/common.json. */
export const siteConfig = {
  defaultLocale: 'fa',
  locales: ['fa'],
  /** Text direction per locale; the root layout sets <html dir>. */
  direction: { fa: 'rtl' },
  /** Latin wordmark shown on the domain rail (public pages, xl and up). */
  domainLabel: 'tadaaee',
  defaultPageSize: 12,
  maxPageSize: 50,
} as const

export type Locale = (typeof siteConfig.locales)[number]
