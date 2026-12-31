'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'

import { ConfirmDialog } from '@/components/feedback/confirm-dialog'
import { useToast } from '@/components/feedback/toaster'
import { Button } from '@/components/ui/button'
import { routes } from '@/config/routes'
import { formatJalali } from '@/lib/format/date'
import type { AdminComment } from '@/types/community'

import { deleteCommentAction, setCommentStatusAction } from '../actions'

const headerCell = 'border-b border-ink px-3 py-3 text-start font-bold'
const cell = 'border-b border-rule px-3 py-3 align-top'
export function CommentsTable({ comments }: { readonly comments: readonly AdminComment[] }) {
  const t = useTranslations('adminReviews')
  const router = useRouter()
  const { notify } = useToast()
  const [deleting, setDeleting] = useState<AdminComment | null>(null)
  const [pending, startTransition] = useTransition()
  const setStatus = (comment: AdminComment, status: 'approved' | 'rejected') =>
    startTransition(async () => {
      const result = await setCommentStatusAction({ id: comment.id, status })
      if (result.ok) {
        notify('success', status === 'approved' ? t('toasts.approved') : t('toasts.rejected'))
        router.refresh()
      } else notify('error', result.error.message)
    })
  const remove = () => {
    const target = deleting
    if (target === null) return
    startTransition(async () => {
      const result = await deleteCommentAction({ id: target.id })
      setDeleting(null)
      if (result.ok) {
        notify('success', t('toasts.deleted'))
        router.refresh()
      } else notify('error', result.error.message)
    })
  }
  if (comments.length === 0) return <p>{t('comments.empty')}</p>
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-start">
          <caption className="sr-only">{t('comments.caption')}</caption>
          <thead>
            <tr>
              <th scope="col" className={headerCell}>
                {t('comments.columns.comment')}
              </th>
              <th scope="col" className={headerCell}>
                {t('comments.columns.post')}
              </th>
              <th scope="col" className={headerCell}>
                {t('comments.columns.date')}
              </th>
              <th scope="col" className={headerCell}>
                {t('comments.columns.actions')}
              </th>
            </tr>
          </thead>
          <tbody>
            {comments.map((comment) => (
              <tr key={comment.id}>
                <th scope="row" className={`${cell} max-w-md text-start font-normal`}>
                  <span className="block font-bold">{comment.authorName}</span>
                  <span className="block whitespace-pre-line">{comment.body}</span>
                </th>
                <td className={cell}>
                  <Link
                    href={routes.admin.editPost(comment.contentId)}
                    className="font-bold text-teal underline underline-offset-4"
                  >
                    {t('comments.openPost')}
                  </Link>
                </td>
                <td className={cell}>{formatJalali(comment.createdAt)}</td>
                <td className={cell}>
                  <div className="flex flex-wrap gap-2">
                    {comment.status !== 'approved' ? (
                      <Button
                        variant="secondary"
                        disabled={pending}
                        onClick={() => setStatus(comment, 'approved')}
                      >
                        {t('actions.approve')}
                      </Button>
                    ) : null}
                    {comment.status !== 'rejected' ? (
                      <Button
                        variant="secondary"
                        disabled={pending}
                        onClick={() => setStatus(comment, 'rejected')}
                      >
                        {t('actions.reject')}
                      </Button>
                    ) : null}
                    <Button
                      variant="secondary"
                      disabled={pending}
                      onClick={() => setDeleting(comment)}
                    >
                      {t('actions.delete')}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmDialog
        open={deleting !== null}
        title={t('deleteDialog.title')}
        body={t('deleteDialog.body')}
        confirmLabel={t('actions.delete')}
        cancelLabel={t('deleteDialog.cancel')}
        pending={pending}
        onConfirm={remove}
        onCancel={() => setDeleting(null)}
      />
    </>
  )
}
