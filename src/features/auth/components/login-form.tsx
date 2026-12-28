'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'

import { applyActionError } from '@/components/forms/apply-action-error'
import { FormAlert } from '@/components/forms/form-alert'
import { TextField } from '@/components/forms/text-field'
import { useFieldText } from '@/components/forms/use-field-text'
import { Button } from '@/components/ui/button'
import { signInFormSchema } from '@/schemas/auth.schema'

import { loginAction } from '../actions'

type SignInValues = z.infer<typeof signInFormSchema>

export function LoginForm({ next }: { readonly next: string | undefined }) {
  const t = useTranslations('adminLogin')
  const fieldText = useFieldText()
  const [formError, setFormError] = useState<string | undefined>()
  const [pending, startTransition] = useTransition()

  const form = useForm<SignInValues>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: { email: '', password: '' },
  })
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form

  const onValid = (values: SignInValues) => {
    setFormError(undefined)
    startTransition(async () => {
      const result = await loginAction({ ...values, next })
      // On success the action redirects, so a returned result is always a failure.
      if (!result.ok) applyActionError(result.error, form, setFormError)
    })
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onValid)(event)
      }}
      className="flex flex-col gap-6"
    >
      <TextField
        id="email"
        label={t('email')}
        type="email"
        autoComplete="username"
        inputMode="email"
        ltr
        error={fieldText(errors.email)}
        {...register('email')}
      />
      <TextField
        id="password"
        label={t('password')}
        type="password"
        autoComplete="current-password"
        ltr
        error={fieldText(errors.password)}
        {...register('password')}
      />
      <FormAlert message={formError} />
      <Button type="submit" disabled={pending}>
        {t('submit')}
      </Button>
    </form>
  )
}
