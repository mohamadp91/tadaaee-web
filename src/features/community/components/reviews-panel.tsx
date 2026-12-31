import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

import { ForbiddenView } from '@/components/feedback/forbidden-view'
import { can } from '@/config/permissions'
import { routes } from '@/config/routes'
import { fetchComments, fetchRatings } from '@/lib/api/endpoints/community'
import { getSession } from '@/lib/auth/session'
import { commentStatusSchema } from '@/schemas/community.schema'

import { CommentsTable } from './comments-table'
import { RatingsTable } from './ratings-table'

const first = (value: string | string[] | undefined) =>
  typeof value === 'string' ? value : undefined
const cursorOf = (value: string | string[] | undefined) => {
  const cursor = first(value)
  return cursor !== undefined && cursor.length <= 512 ? cursor : undefined
}
export async function ReviewsPanel({
  searchParams,
}: {
  readonly searchParams: Readonly<Record<string, string | string[] | undefined>>
}) {
  const user = await getSession()
  if (user === null || !can(user.role, 'comments.moderate')) return <ForbiddenView />
  const t = await getTranslations('adminReviews')
  const status = commentStatusSchema.safeParse(first(searchParams.status)).data ?? 'pending'
  const cursor = cursorOf(searchParams.cursor)
  const ratingCursor = cursorOf(searchParams.ratingCursor)
  const showRatings = can(user.role, 'ratings.moderate')
  const [comments, ratings] = await Promise.all([
    fetchComments(status, cursor),
    showRatings ? fetchRatings(ratingCursor) : Promise.resolve(undefined),
  ])
  const base = routes.admin.reviews()
  const href = (params: Record<string, string>) =>
    `${base}?${new URLSearchParams(params).toString()}`
  return (
    <div className="flex flex-col gap-14">
      <section className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <h1 className="text-4xl">{t('title')}</h1>
          <p className="text-ink-2">{t('lead')}</p>
        </header>
        <nav aria-label={t('tabs.label')} className="flex flex-wrap gap-6">
          {commentStatusSchema.options.map((tab) => (
            <Link
              key={tab}
              href={href({ status: tab })}
              aria-current={tab === status ? 'page' : undefined}
              className="inline-flex min-h-11 items-center border-b-2 border-transparent font-bold hover:border-gold aria-[current=page]:border-teal"
            >
              {tab === 'pending'
                ? t('tabs.pending')
                : tab === 'approved'
                  ? t('tabs.approved')
                  : t('tabs.rejected')}
            </Link>
          ))}
        </nav>
        <CommentsTable comments={comments.items} />
        {comments.nextCursor === null ? null : (
          <Link
            href={href({ status, cursor: comments.nextCursor })}
            className="font-bold text-teal underline underline-offset-4"
          >
            {t('next')}
          </Link>
        )}
      </section>
      {ratings === undefined ? null : (
        <section className="flex flex-col gap-6" aria-labelledby="ratings-heading">
          <h2 id="ratings-heading" className="text-3xl">
            {t('ratings.title')}
          </h2>
          <RatingsTable ratings={ratings.items} />
          {ratings.nextCursor === null ? null : (
            <Link
              href={href({ status, ratingCursor: ratings.nextCursor })}
              className="font-bold text-teal underline underline-offset-4"
            >
              {t('next')}
            </Link>
          )}
        </section>
      )}
    </div>
  )
}
