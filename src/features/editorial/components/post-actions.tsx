'use client'

import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'

import { ConfirmDialog } from '@/components/feedback/confirm-dialog'
import { useToast } from '@/components/feedback/toaster'
import { Button } from '@/components/ui/button'
import { routes } from '@/config/routes'
import type { PostStatus } from '@/types/editorial'

import { deletePostAction, transitionPostAction } from '../actions'

import { PostStatusName } from './post-status-name'

type Action = 'publish' | 'unpublish' | 'archive'

export function PostActions({
  id,
  status,
  canPublish,
  canDelete,
}: {
  readonly id: string
  readonly status: PostStatus
  readonly canPublish: boolean
  readonly canDelete: boolean
}) {
  const t = useTranslations('adminEditor')
  const router = useRouter()
  const { notify } = useToast()
  const [pending, startTransition] = useTransition()
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const doneMessage = (action: Action) =>
    action === 'publish'
      ? t('actions.published')
      : action === 'archive'
        ? t('actions.archived')
        : status === 'archived'
          ? t('actions.restored')
          : t('actions.unpublished')
  const run = (action: Action) =>
    startTransition(async () => {
      const result = await transitionPostAction({ id, action })
      if (result.ok) {
        notify('success', doneMessage(action))
        router.refresh()
      } else notify('error', result.error.message)
    })
  const remove = () =>
    startTransition(async () => {
      const result = await deletePostAction({ id })
      setConfirmingDelete(false)
      if (result.ok) {
        notify('success', t('actions.deleted'))
        router.replace(routes.admin.posts())
      } else notify('error', result.error.message)
    })
  return (
    <div className="flex flex-wrap items-center gap-3 border-y border-rule py-4">
      <p className="me-auto">
        <span className="font-bold">{t('statusLabel')}: </span>
        <PostStatusName status={status} />
      </p>
      {status === 'draft' && canPublish ? (
        <Button disabled={pending} onClick={() => run('publish')}>
          {t('actions.publish')}
        </Button>
      ) : null}
      {status === 'published' ? (
        <Button variant="secondary" disabled={pending} onClick={() => run('unpublish')}>
          {t('actions.unpublish')}
        </Button>
      ) : null}
      {status === 'archived' ? (
        <Button variant="secondary" disabled={pending} onClick={() => run('unpublish')}>
          {t('actions.restore')}
        </Button>
      ) : null}
      {status !== 'archived' ? (
        <Button variant="secondary" disabled={pending} onClick={() => run('archive')}>
          {t('actions.archive')}
        </Button>
      ) : null}
      {canDelete && status !== 'published' ? (
        <Button variant="secondary" disabled={pending} onClick={() => setConfirmingDelete(true)}>
          {t('actions.delete')}
        </Button>
      ) : null}
      <ConfirmDialog
        open={confirmingDelete}
        title={t('deleteDialog.title')}
        body={t('deleteDialog.body')}
        confirmLabel={t('actions.delete')}
        cancelLabel={t('deleteDialog.cancel')}
        pending={pending}
        onConfirm={remove}
        onCancel={() => setConfirmingDelete(false)}
      />
    </div>
  )
}
