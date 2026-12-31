import type { Metadata } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'

import { ToasterProvider } from '@/components/feedback/toaster'
import { pickClientMessages } from '@/lib/i18n/client-messages'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('adminCommon')
  return { title: t('panelTitle'), robots: { index: false, follow: false } }
}

/** Admin strings reach the browser only through this provider, never on public pages. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations('adminCommon')
  const messages = await pickClientMessages([
    'adminCommon',
    'adminLogin',
    'adminUsers',
    'adminProfile',
    'adminPosts',
    'adminEditor',
    'adminReviews',
    'adminSettings',
    'adminAuthors',
    'adminTaxonomy',
    'postTypes',
    'validation',
  ])

  return (
    <NextIntlClientProvider messages={messages}>
      <a
        href="#main-content"
        className="sr-only rounded-xs bg-paper-raised px-4 py-2 focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50"
      >
        {t('skipToContent')}
      </a>
      <ToasterProvider regionLabel={t('toast.region')} dismissLabel={t('toast.dismiss')}>
        {children}
      </ToasterProvider>
    </NextIntlClientProvider>
  )
}
