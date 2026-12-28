import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

import { buttonClassName } from '@/components/ui/button'
import { routes } from '@/config/routes'

/** Shown when the signed-in role lacks the section. Controls are already hidden by the matrix. */
export async function ForbiddenView() {
  const tErrors = await getTranslations('errors')
  const t = await getTranslations('adminCommon')
  return (
    <section className="flex flex-col items-start gap-6">
      <h1 className="text-4xl">{tErrors('forbidden')}</h1>
      <Link href={routes.admin.profile()} className={buttonClassName('secondary')}>
        {t('forbiddenBack')}
      </Link>
    </section>
  )
}
