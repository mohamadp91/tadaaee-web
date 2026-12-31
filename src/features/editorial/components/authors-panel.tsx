import { getTranslations } from 'next-intl/server'

import { ForbiddenView } from '@/components/feedback/forbidden-view'
import { can } from '@/config/permissions'
import { fetchAuthorsPage } from '@/lib/api/endpoints/authors'
import { fetchUsers } from '@/lib/api/endpoints/users'
import { getSession } from '@/lib/auth/session'

import { AuthorsManager } from './authors-manager'

export async function AuthorsPanel({
  searchParams,
}: {
  readonly searchParams: Readonly<Record<string, string | string[] | undefined>>
}) {
  const user = await getSession()
  if (user === null || !can(user.role, 'authors.manage')) return <ForbiddenView />
  const t = await getTranslations('adminAuthors')
  const rawCursor = searchParams.cursor
  const cursor = typeof rawCursor === 'string' && rawCursor.length <= 512 ? rawCursor : undefined
  const [page, users] = await Promise.all([fetchAuthorsPage(cursor), fetchUsers()])
  return (
    <section className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl">{t('title')}</h1>
        <p className="text-ink-2">{t('lead')}</p>
      </header>
      <AuthorsManager authors={page.items} users={users.items} nextCursor={page.nextCursor} />
    </section>
  )
}
