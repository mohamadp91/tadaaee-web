import { getTranslations } from 'next-intl/server'

import { ForbiddenView } from '@/components/feedback/forbidden-view'
import { can } from '@/config/permissions'
import { fetchAdminSite } from '@/lib/api/endpoints/site'
import { getSession } from '@/lib/auth/session'

import { SettingsForm } from './settings-form'

export async function SettingsPanel() {
  const user = await getSession()
  if (user === null || !can(user.role, 'site_settings.manage')) return <ForbiddenView />
  const t = await getTranslations('adminSettings')
  const settings = await fetchAdminSite()
  return (
    <section className="flex max-w-2xl flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl">{t('title')}</h1>
        <p className="text-ink-2">{t('lead')}</p>
      </header>
      <SettingsForm initial={settings} />
    </section>
  )
}
