import { getTranslations } from 'next-intl/server'

import { ForbiddenView } from '@/components/feedback/forbidden-view'
import { can } from '@/config/permissions'
import { fetchTerms } from '@/lib/api/endpoints/taxonomy'
import { getSession } from '@/lib/auth/session'

import { TermsManager } from './terms-manager'

export async function TaxonomyPanel() {
  const user = await getSession()
  if (user === null || !can(user.role, 'taxonomy.manage')) return <ForbiddenView />
  const t = await getTranslations('adminTaxonomy')
  const [categories, tags] = await Promise.all([fetchTerms('category'), fetchTerms('tag')])
  return (
    <div className="flex flex-col gap-14">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl">{t('title')}</h1>
        <p className="text-ink-2">{t('lead')}</p>
      </header>
      <TermsManager kind="category" terms={categories} />
      <TermsManager kind="tag" terms={tags} />
    </div>
  )
}
