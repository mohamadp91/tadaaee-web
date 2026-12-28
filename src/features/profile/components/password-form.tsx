'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'

import { useToast } from '@/components/feedback/toaster'
import { applyActionError } from '@/components/forms/apply-action-error'
import { FormAlert } from '@/components/forms/form-alert'
import { TextField } from '@/components/forms/text-field'
import { useFieldText } from '@/components/forms/use-field-text'
import { Button } from '@/components/ui/button'
import { PASSWORD_MIN_LENGTH } from '@/config/auth'
import { changePasswordFormSchema } from '@/schemas/user.schema'

import { changePasswordAction } from '../actions'

type Values = z.infer<typeof changePasswordFormSchema>

export function PasswordForm() {
  const t = useTranslations('adminProfile')
  const { notify } = useToast()
  const fieldText = useFieldText()
  const [formError, setFormError] = useState<string | undefined>()
  const [pending, startTransition] = useTransition()

  const form = useForm<Values>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: { currentPassword: '', password: '', confirmPassword: '' },
  })
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = form

  const onValid = (values: Values) => {
    setFormError(undefined)
    startTransition(async () => {
      const result = await changePasswordAction(values)
      if (result.ok) {
        reset()
        notify('success', t('password.changed'))
      } else {
        applyActionError(result.error, form, setFormError)
      }
    })
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onValid)(event)
      }}
      className="flex flex-col gap-5"
    >
      <TextField
        id="password-current"
        label={t('password.current')}
        type="password"
        autoComplete="current-password"
        ltr
        error={fieldText(errors.currentPassword)}
        {...register('currentPassword')}
      />
      <TextField
        id="password-next"
        label={t('password.next')}
        type="password"
        autoComplete="new-password"
        ltr
        hint={t('password.hint', { min: PASSWORD_MIN_LENGTH })}
        error={fieldText(errors.password)}
        {...register('password')}
      />
      <TextField
        id="password-repeat"
        label={t('password.repeat')}
        type="password"
        autoComplete="new-password"
        ltr
        error={fieldText(errors.confirmPassword)}
        {...register('confirmPassword')}
      />
      <FormAlert message={formError} />
      <div>
        <Button type="submit" disabled={pending}>
          {t('password.submit')}
        </Button>
      </div>
    </form>
  )
}
