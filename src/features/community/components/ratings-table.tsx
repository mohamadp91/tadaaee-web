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
import { formatNumber } from '@/lib/format/number'
import type { AdminRating } from '@/types/community'

import { deleteRatingAction } from '../actions'

const headerCell = 'border-b border-ink px-3 py-3 text-start font-bold'
const cell = 'border-b border-rule px-3 py-3 align-middle'
export function RatingsTable({ ratings }: { readonly ratings: readonly AdminRating[] }) {
  const t = useTranslations('adminReviews')
  const router = useRouter()
  const { notify } = useToast()
  const [deleting, setDeleting] = useState<AdminRating | null>(null)
  const [pending, startTransition] = useTransition()
  const remove = () => {
    const target = deleting
    if (target === null) return
    startTransition(async () => {
      const result = await deleteRatingAction({ id: target.id })
      setDeleting(null)
      if (result.ok) {
        notify('success', t('toasts.deleted'))
        router.refresh()
      } else notify('error', result.error.message)
    })
  }
  if (ratings.length === 0) return <p>{t('ratings.empty')}</p>
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-start">
          <caption className="sr-only">{t('ratings.caption')}</caption>
          <thead>
            <tr>
              <th scope="col" className={headerCell}>
                {t('ratings.columns.score')}
              </th>
              <th scope="col" className={headerCell}>
                {t('ratings.columns.post')}
              </th>
              <th scope="col" className={headerCell}>
                {t('ratings.columns.date')}
              </th>
              <th scope="col" className={headerCell}>
                {t('ratings.columns.actions')}
              </th>
            </tr>
          </thead>
          <tbody>
            {ratings.map((rating) => (
              <tr key={rating.id}>
                <th scope="row" className={`${cell} text-start font-bold`}>
                  {formatNumber(rating.score)}
                </th>
                <td className={cell}>
                  <Link
                    href={routes.admin.editPost(rating.contentId)}
                    className="font-bold text-teal underline underline-offset-4"
                  >
                    {t('comments.openPost')}
                  </Link>
                </td>
                <td className={cell}>{formatJalali(rating.createdAt)}</td>
                <td className={cell}>
                  <Button
                    variant="secondary"
                    disabled={pending}
                    onClick={() => setDeleting(rating)}
                  >
                    {t('actions.delete')}
                  </Button>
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
