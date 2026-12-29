import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

import { ForbiddenView } from '@/components/feedback/forbidden-view'
import { SelectField } from '@/components/forms/select-field'
import { Button, buttonClassName } from '@/components/ui/button'
import { can } from '@/config/permissions'
import { POST_TYPES } from '@/config/post-types'
import { routes } from '@/config/routes'
import { getSession } from '@/lib/auth/session'
import { formatJalali } from '@/lib/format/date'
import { joinPostTypeNames } from '@/lib/i18n/post-type-label'

import { listAdminPosts, parseListFilters } from '../queries'

import { PostStatusName } from './post-status-name'

const headerCell = 'border-b border-ink px-3 py-3 text-start font-bold'
const cell = 'border-b border-rule px-3 py-3 align-middle'

export async function PostsPanel({
  searchParams,
}: {
  readonly searchParams: Readonly<Record<string, string | string[] | undefined>>
}) {
  const user = await getSession()
  if (user === null || !can(user.role, 'content.create')) return <ForbiddenView />

  const t = await getTranslations('adminPosts')
  const tTypes = await getTranslations('postTypes')
  const filters = parseListFilters(searchParams)
  const page = await listAdminPosts(filters)

  const label = (type: (typeof POST_TYPES)[number]) =>
    joinPostTypeNames(
      tTypes(/* i18n-dynamic */ `${type}.name`),
      tTypes(/* i18n-dynamic */ `${type}.secondary`),
    )

  const nextParams = new URLSearchParams()
  if (filters.status !== undefined) nextParams.set('status', filters.status)
  if (filters.postType !== undefined) nextParams.set('postType', filters.postType)
  if (page.nextCursor !== null) nextParams.set('cursor', page.nextCursor)

  const firstParams = new URLSearchParams()
  if (filters.status !== undefined) firstParams.set('status', filters.status)
  if (filters.postType !== undefined) firstParams.set('postType', filters.postType)
  const firstHref = `${routes.admin.posts()}${firstParams.size === 0 ? '' : `?${firstParams}`}`

  return (
    <section className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl">{t('title')}</h1>
          <p className="text-ink-2">{t('lead')}</p>
        </div>
        <Link href={routes.admin.newPost()} className={buttonClassName()}>
          {t('create')}
        </Link>
      </header>

      <form method="get" action={routes.admin.posts()} className="flex flex-wrap items-end gap-4">
        <SelectField
          id="filter-status"
          name="status"
          label={t('filters.status')}
          defaultValue={filters.status ?? ''}
        >
          <option value="">{t('filters.all')}</option>
          <option value="draft">{t('status.draft')}</option>
          <option value="published">{t('status.published')}</option>
          <option value="archived">{t('status.archived')}</option>
        </SelectField>
        <SelectField
          id="filter-postType"
          name="postType"
          label={t('filters.postType')}
          defaultValue={filters.postType ?? ''}
        >
          <option value="">{t('filters.all')}</option>
          {POST_TYPES.map((type) => (
            <option key={type} value={type}>
              {label(type)}
            </option>
          ))}
        </SelectField>
        <Button type="submit" variant="secondary">
          {t('filters.apply')}
        </Button>
        <Link href={routes.admin.posts()} className="inline-flex min-h-11 items-center underline">
          {t('filters.reset')}
        </Link>
      </form>

      {page.items.length === 0 ? (
        <p>{t('empty')}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start">
            <caption className="sr-only">{t('caption')}</caption>
            <thead>
              <tr>
                <th scope="col" className={headerCell}>
                  {t('columns.title')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('columns.postType')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('columns.status')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('columns.updated')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('columns.actions')}
                </th>
              </tr>
            </thead>
            <tbody>
              {page.items.map((post) => (
                <tr key={post.id}>
                  <th scope="row" className={`${cell} text-start font-bold`}>
                    {post.title}
                  </th>
                  <td className={cell}>{label(post.postType)}</td>
                  <td className={cell}>
                    <PostStatusName status={post.status} />
                  </td>
                  <td className={cell}>{formatJalali(post.updatedAt)}</td>
                  <td className={cell}>
                    <Link
                      href={routes.admin.editPost(post.id)}
                      className="inline-flex min-h-11 items-center font-bold text-teal underline underline-offset-4"
                    >
                      {t('edit')}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <nav className="flex gap-6" aria-label={t('caption')}>
        {filters.cursor === undefined ? null : (
          <Link href={firstHref} className="font-bold text-teal underline underline-offset-4">
            {t('first')}
          </Link>
        )}
        {page.hasNextPage ? (
          <Link
            href={`${routes.admin.posts()}?${nextParams.toString()}`}
            className="font-bold text-teal underline underline-offset-4"
          >
            {t('next')}
          </Link>
        ) : null}
      </nav>
    </section>
  )
}
