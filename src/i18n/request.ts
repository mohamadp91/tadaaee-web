import { getRequestConfig } from 'next-intl/server'

import { siteConfig } from '@/config/site'

import { loadMessages } from './messages'

/** No locale prefix in URLs: the site is Persian-only for now (contract section 6.1). */
export default getRequestConfig(async () => {
  const locale = siteConfig.defaultLocale
  return { locale, messages: await loadMessages(locale) }
})
