import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'

import { ClientErrorReporter } from '@/components/feedback/client-error-reporter'
import { siteConfig, type Locale } from '@/config/site'
import '@styles/globals.css'

import { fontVariables } from './fonts'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('common')
  return { title: t('siteName') }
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
