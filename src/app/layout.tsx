import type { Metadata, Viewport } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'
import { ClientErrorReporter } from '@/components/feedback/client-error-reporter'
import { env } from '@/config/env'
import { siteConfig, type Locale } from '@/config/site'
import '@styles/globals.css'
import { fontVariables } from './fonts'
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: siteConfig.themeColor,
}
export async function generateMetadata(): Promise<Metadata> {
  const [common, seo] = await Promise.all([getTranslations('common'), getTranslations('seo')])
  return {
    metadataBase: new URL(env.SITE_URL),
    title: {
      default: common('siteName'),
      template: seo.raw('titleTemplate').replace('{title}', '%s'),
    },
    description: seo('defaultDescription'),
    applicationName: common('siteName'),
    openGraph: { siteName: common('siteName'), locale: 'fa_IR', type: 'website' },
  }
}
export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = (await getLocale()) as Locale
  return (
    <html lang={locale} dir={siteConfig.direction[locale]} className={fontVariables}>
      <body>
        <ClientErrorReporter />
        {children}
      </body>
    </html>
  )
}
