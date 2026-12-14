import { getTranslations } from 'next-intl/server'

import { ArrowLink } from '@/components/ui/arrow-link'
import { routes } from '@/config/routes'

export default async function NotFound() {
  const t = await getTranslations('errors')

  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-start justify-center gap-6 px-6 py-16"
    >
      <h1 className="text-5xl">{t('page.notFoundTitle')}</h1>
      <p className="text-ink-2">{t('page.notFoundBody')}</p>
      <ArrowLink href={routes.home()}>{t('page.home')}</ArrowLink>
    </main>
  )
}
