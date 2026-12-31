import { getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'
import type { ShellData } from '@/types/shell'
import { DomainRail } from './domain-rail'
import { Footer } from './footer'
import { Masthead } from './masthead'
import { SkipLink } from './skip-link'

/** The public page frame: skip link, domain rail, masthead, main, footer. */
export async function PublicShell({ shell, children }: { shell: ShellData; children: ReactNode }) {
  const t = await getTranslations('nav')
  return (
    <>
      <SkipLink label={t('skipToContent')} />
      <DomainRail />
      <Masthead counts={shell.counts} siteTitle={shell.settings?.title} />
      <main id="main-content" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer settings={shell.settings} />
    </>
  )
}
