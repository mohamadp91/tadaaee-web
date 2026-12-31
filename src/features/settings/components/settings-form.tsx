'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import type { z } from 'zod'

import { useToast } from '@/components/feedback/toaster'
import { applyActionError } from '@/components/forms/apply-action-error'
import { FormAlert } from '@/components/forms/form-alert'
import { TextField } from '@/components/forms/text-field'
import { TextareaField } from '@/components/forms/textarea-field'
import { useFieldText } from '@/components/forms/use-field-text'
import { Button } from '@/components/ui/button'
import {
  SITE_ABOUT_MAX,
  SITE_DESCRIPTION_MAX,
  SOCIAL_LINKS_MAX,
  siteSettingsSchema,
} from '@/schemas/site.schema'
import type { SiteSettings } from '@/types/site'

import { saveSiteSettingsAction } from '../actions'

type Values = z.infer<typeof siteSettingsSchema>

export function SettingsForm({ initial }: { readonly initial: SiteSettings }) {
  const t = useTranslations('adminSettings')
  const router = useRouter()
  const { notify } = useToast()
  const fieldText = useFieldText()
  const [formError, setFormError] = useState<string>()
  const [pending, startTransition] = useTransition()
  const form = useForm<Values>({
    resolver: zodResolver(siteSettingsSchema),
    defaultValues: initial,
  })
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = form
  const { fields, append, remove } = useFieldArray({ control, name: 'socialLinks' })
  const onValid = (values: Values) => {
    setFormError(undefined)
    startTransition(async () => {
      const result = await saveSiteSettingsAction(values)
      if (result.ok) {
        reset(result.data)
        notify('success', t('saved'))
        router.refresh()
      } else applyActionError(result.error, form, setFormError)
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
        id="site-title"
        label={t('fields.title')}
        error={fieldText(errors.title)}
        {...register('title')}
      />
      <TextareaField
        id="site-description"
        label={t('fields.description')}
        hint={t('fields.descriptionHint', { max: SITE_DESCRIPTION_MAX })}
        rows={3}
        error={fieldText(errors.description)}
        {...register('description')}
      />
      <TextareaField
        id="site-about"
        label={t('fields.about')}
        hint={t('fields.aboutHint', { max: SITE_ABOUT_MAX })}
        rows={10}
        error={fieldText(errors.about)}
        {...register('about')}
      />
      <fieldset className="flex flex-col gap-5">
        <legend className="mb-2 text-2xl">{t('social.title')}</legend>
        {fields.length === 0 ? <p className="text-ink-2">{t('social.empty')}</p> : null}
        {fields.map((field, index) => (
          <div
            key={field.id}
            role="group"
            aria-label={t('social.itemLabel', { n: index + 1 })}
            className="flex flex-col gap-3 border border-rule p-4"
          >
            <TextField
              id={`social-platform-${index}`}
              label={t('social.platform')}
              error={fieldText(errors.socialLinks?.[index]?.platform)}
              {...register(`socialLinks.${index}.platform`)}
            />
            <TextField
              id={`social-url-${index}`}
              label={t('social.url')}
              type="url"
              ltr
              error={fieldText(errors.socialLinks?.[index]?.url)}
              {...register(`socialLinks.${index}.url`)}
            />
            <div>
              <Button variant="secondary" onClick={() => remove(index)}>
                {t('social.removeItem', { n: index + 1 })}
              </Button>
            </div>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-4">
          <Button
            variant="secondary"
            disabled={fields.length >= SOCIAL_LINKS_MAX}
            onClick={() => append({ platform: '', url: '' })}
          >
            {t('social.add')}
          </Button>
          {fields.length >= SOCIAL_LINKS_MAX ? (
            <p className="text-sm text-ink-2">{t('social.limit', { max: SOCIAL_LINKS_MAX })}</p>
          ) : null}
        </div>
      </fieldset>
      <FormAlert message={formError} />
      <div>
        <Button type="submit" disabled={pending}>
          {t('save')}
        </Button>
      </div>
    </form>
  )
}
