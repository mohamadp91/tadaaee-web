'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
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
import { updateProfileInputSchema } from '@/schemas/user.schema'

import { updateProfileAction } from '../actions'

type Values = z.infer<typeof updateProfileInputSchema>

export function ProfileForm({ displayName }: { readonly displayName: string }) {
  const t = useTranslations('adminProfile')
  const router = useRouter()
  const { notify } = useToast()
  const fieldText = useFieldText()
  const [formError, setFormError] = useState<string | undefined>()
  const [pending, startTransition] = useTransition()

  const form = useForm<Values>({
    resolver: zodResolver(updateProfileInputSchema),
    defaultValues: { displayName },
  })
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form

  const onValid = (values: Values) => {
    setFormError(undefined)
    startTransition(async () => {
      const result = await updateProfileAction(values)
      if (result.ok) {
        notify('success', t('saved'))
        router.refresh()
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
        id="profile-displayName"
        label={t('displayName')}
        autoComplete="name"
        error={fieldText(errors.displayName)}
        {...register('displayName')}
      />
      <FormAlert message={formError} />
      <div>
        <Button type="submit" disabled={pending}>
          {t('save')}
        </Button>
      </div>
    </form>
  )
}
