import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

import { ForbiddenView } from '@/components/feedback/forbidden-view'
import { can } from '@/config/permissions'
import { routes } from '@/config/routes'
import { getSession } from '@/lib/auth/session'

import { listAuthors, loadPost } from '../queries'

import { PostActions } from './post-actions'
import { PostEditor } from './post-editor'

export async function PostEditorPanel({ id }: { readonly id?: string | undefined }) {
  const user = await getSession()
  if (user === null || !can(user.role, 'content.create')) return <ForbiddenView />
  const t = await getTranslations('adminEditor')
  const [authors, post] = await Promise.all([
    listAuthors(),
    id === undefined ? Promise.resolve(undefined) : loadPost(id),
  ])
  return (
    <section className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Link
          href={routes.admin.posts()}
          className="inline-flex min-h-11 items-center self-start font-bold text-teal underline underline-offset-4"
        >
          {t('back')}
        </Link>
        <h1 className="text-4xl">{post === undefined ? t('newTitle') : t('editTitle')}</h1>
      </header>
      {post === undefined ? null : (
        <PostActions
          id={post.id}
          status={post.status}
          canPublish={can(user.role, 'content.publish.own')}
          canDelete={can(user.role, 'content.delete')}
        />
      )}
      <PostEditor post={post} authors={authors} />
    </section>
  )
}
