'use client'

import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'

import { ConfirmDialog } from '@/components/feedback/confirm-dialog'
import { useToast } from '@/components/feedback/toaster'
import { Button } from '@/components/ui/button'
import { RoleName } from '@/components/ui/role-name'
import type { AdminUser } from '@/types/user'

import { updateUserAction } from '../actions'

import { UserDialog, type UserDialogState } from './user-dialog'

interface UsersManagerProps {
  readonly users: readonly AdminUser[]
  readonly currentEmail: string
}

const headerCell = 'border-b border-ink px-3 py-3 text-start font-bold'
const cell = 'border-b border-rule px-3 py-3 align-middle'

export function UsersManager({ users, currentEmail }: UsersManagerProps) {
  const t = useTranslations('adminUsers')
  const router = useRouter()
  const { notify } = useToast()
  const [dialog, setDialog] = useState<UserDialogState | null>(null)
  const [toggling, setToggling] = useState<AdminUser | null>(null)
  const [pending, startTransition] = useTransition()

  const finishDialog = (message: string) => {
    setDialog(null)
    notify('success', message)
    router.refresh()
  }

  const confirmToggle = () => {
    const target = toggling
    if (target === null) return
    startTransition(async () => {
      const result = await updateUserAction({ id: target.id, active: !target.active })
      if (result.ok) {
        notify('success', target.active ? t('toasts.deactivated') : t('toasts.activated'))
        router.refresh()
      } else {
        notify('error', result.error.message)
      }
      setToggling(null)
    })
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        <div>
          <Button onClick={() => setDialog({ kind: 'create' })}>{t('actions.create')}</Button>
        </div>
        <p className="text-sm text-ink-2">{t('guestNote')}</p>
      </div>

      {users.length === 0 ? (
        <p>{t('empty')}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start">
            <caption className="sr-only">{t('caption')}</caption>
            <thead>
              <tr>
                <th scope="col" className={headerCell}>
                  {t('columns.user')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('columns.role')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('columns.status')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('columns.actions')}
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isSelf = user.email === currentEmail
                return (
                  <tr key={user.id}>
                    <th scope="row" className={`${cell} text-start font-normal`}>
                      <span className="block font-bold">
                        {user.displayName}
                        {isSelf ? <span className="text-ink-2"> ({t('you')})</span> : null}
                      </span>
                      <span dir="ltr" className="block text-sm text-ink-2">
                        {user.email}
                      </span>
                    </th>
                    <td className={cell}>
                      <RoleName role={user.role} />
                    </td>
                    <td className={cell}>
                      {user.active ? t('status.active') : t('status.inactive')}
                    </td>
                    <td className={cell}>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          onClick={() => setDialog({ kind: 'edit', user })}
                        >
                          {t('actions.edit')}
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => setDialog({ kind: 'password', user })}
                        >
                          {t('actions.resetPassword')}
                        </Button>
                        {isSelf ? null : (
                          <Button variant="secondary" onClick={() => setToggling(user)}>
                            {user.active ? t('actions.deactivate') : t('actions.activate')}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <UserDialog
        state={dialog}
        currentEmail={currentEmail}
        onClose={() => setDialog(null)}
        onSaved={finishDialog}
      />

      <ConfirmDialog
        open={toggling !== null}
        title={toggling?.active === false ? t('toggle.activateTitle') : t('toggle.deactivateTitle')}
        body={toggling?.active === false ? t('toggle.activateBody') : t('toggle.deactivateBody')}
        confirmLabel={toggling?.active === false ? t('actions.activate') : t('actions.deactivate')}
        cancelLabel={t('dialog.cancel')}
        pending={pending}
        onConfirm={confirmToggle}
        onCancel={() => setToggling(null)}
      />
    </>
  )
}
