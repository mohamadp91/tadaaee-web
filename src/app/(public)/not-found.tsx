import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

import { DoubleRule } from '@/components/ui/double-rule'
import { routes } from '@/config/routes'
import { formatNumber } from '@/lib/format/number'
import containerStyles from '@styles/layouts/container.module.css'

export default async function NotFound() {
  const [t, nav] = await Promise.all([getTranslations('errors.page'), getTranslations('nav')])
  return (
    <>
      <DoubleRule />
      <div className={`${containerStyles.wide} pt-16 pb-32 md:pt-24 md:pb-40`}>
        <p
          aria-hidden="true"
          className="font-display text-[120px] leading-none font-bold text-teal md:text-[240px]"
        >
          {formatNumber(404)}
        </p>
        <h1 className="mt-3 mb-2 font-display text-4xl font-bold md:text-[56px]">
          {t('notFoundTitle')}
        </h1>
        <p className="mb-5 max-w-[520px] text-xl text-ink-2">{t('notFoundBody')}</p>
        <p className="flex gap-6">
          <Link href={routes.home()} className="font-bold text-teal underline underline-offset-4">
            {t('home')}
          </Link>
          <Link href={routes.search()} className="font-bold text-teal underline underline-offset-4">
            {nav('search')}
          </Link>
        </p>
      </div>
    </>
  )
}
