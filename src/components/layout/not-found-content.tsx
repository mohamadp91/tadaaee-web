import { getTranslations } from 'next-intl/server'
import { ArrowLink } from '@/components/ui/arrow-link'
import { buttonClassName } from '@/components/ui/button'
import { routes } from '@/config/routes'
import { formatNumber } from '@/lib/format/number'
import containerStyles from '@styles/layouts/container.module.css'

/** The 404 message, without the page frame. */
export async function NotFoundContent() {
  const [t, nav] = await Promise.all([getTranslations('errors'), getTranslations('nav')])
  return (
    <div
      className={`${containerStyles.wide} flex min-h-[60dvh] flex-col items-start justify-center gap-6 py-16`}
    >
      <p aria-hidden="true" className="font-display text-9xl leading-none font-bold text-teal">
        {formatNumber(404)}
      </p>
      <h1 className="text-5xl">{t('page.notFoundTitle')}</h1>
      <p className="max-w-xl text-ink-2">{t('page.notFoundBody')}</p>
      <div className="flex flex-wrap gap-4">
        <ArrowLink variant="primary" href={routes.home()}>
          {t('page.home')}
        </ArrowLink>
        <a href={routes.search()} className={buttonClassName('secondary')}>
          {nav('search')}
        </a>
      </div>
    </div>
  )
}
