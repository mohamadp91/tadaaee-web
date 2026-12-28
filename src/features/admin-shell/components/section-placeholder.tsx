import { getTranslations } from 'next-intl/server'

import { ForbiddenView } from '@/components/feedback/forbidden-view'
import { can, SECTION_PERMISSION, type AdminNavKey } from '@/config/permissions'
import { getSession } from '@/lib/auth/session'

/** Stand-in for sections built in later branches (posts, reviews, settings). */
export async function SectionPlaceholder({ section }: { readonly section: AdminNavKey }) {
  const user = await getSession()
  if (user === null || !can(user.role, SECTION_PERMISSION[section])) return <ForbiddenView />

  const t = await getTranslations({ locale: 'fa', namespace: 'adminCommon' })
  const title =
    section === 'posts'
      ? t('nav.posts')
      : section === 'reviews'
        ? t('nav.reviews')
        : t('nav.settings')

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-4xl">{title}</h1>
      <p className="text-ink-2">{t('comingSoon')}</p>
    </section>
  )
}
