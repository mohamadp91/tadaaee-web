'use client'

import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'

import { ConfirmDialog } from '@/components/feedback/confirm-dialog'
import { Button } from '@/components/ui/button'

import { logoutAction } from '../actions'

/** The signed-in person and the sign-out control with its confirmation. */
export function AccountMenu({
  displayName,
  email,
}: {
  readonly displayName: string
  readonly email: string
}) {
  const t = useTranslations('adminCommon')
  const [confirming, setConfirming] = useState(false)
  const [pending, startTransition] = useTransition()

  const signOut = () => {
    startTransition(async () => {
      await logoutAction({})
    })
  }

  return (
    <div className="flex items-center gap-4">
      <p className="text-sm text-ink-2">
        <span className="sr-only">{t('signedInAs')} </span>
        <span className="block font-bold text-ink">{displayName}</span>
        <span dir="ltr" className="block">
          {email}
        </span>
      </p>
      <Button variant="secondary" onClick={() => setConfirming(true)}>
        {t('signOut.button')}
      </Button>
      <ConfirmDialog
        open={confirming}
        title={t('signOut.title')}
        body={t('signOut.body')}
        confirmLabel={t('signOut.confirm')}
        cancelLabel={t('signOut.cancel')}
        pending={pending}
        onConfirm={signOut}
        onCancel={() => setConfirming(false)}
      />
    </div>
  )
}
