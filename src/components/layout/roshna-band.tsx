import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

import { routes } from '@/config/routes'

export async function RoshnaBand() {
  const t = await getTranslations('roshna')
  return (
    <section aria-labelledby="roshna-band" className="border-t border-rule bg-paper-sunken">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8">
        <div>
          <h2 id="roshna-band" className="font-display text-2xl font-bold">
            {t('band.kicker')}
          </h2>
          <p className="text-ink-2">{t('band.text')}</p>
        </div>
        <Link href={routes.roshna()} className="font-bold text-teal underline underline-offset-4">
          {t('band.link')}
        </Link>
      </div>
    </section>
  )
}
