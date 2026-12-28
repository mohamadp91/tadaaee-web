import { getTranslations } from 'next-intl/server'

import { ForbiddenView } from '@/components/feedback/forbidden-view'
import { can } from '@/config/permissions'
import { getSession } from '@/lib/auth/session'

import { listUsers } from '../queries'

import { UsersManager } from './users-manager'

export async function UsersPanel() {
  const me = await getSession()
  if (me === null || !can(me.role, 'users.manage')) return <ForbiddenView />

  const t = await getTranslations('adminUsers')
  const users = await listUsers()

  return (
    <section className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl">{t('title')}</h1>
        <p className="text-ink-2">{t('lead')}</p>
      </header>
      <UsersManager users={users} currentEmail={me.email} />
    </section>
  )
}
