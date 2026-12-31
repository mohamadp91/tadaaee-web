'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'

import { applyActionError } from '@/components/forms/apply-action-error'
import { FormAlert } from '@/components/forms/form-alert'
import { TextField } from '@/components/forms/text-field'
import { TextareaField } from '@/components/forms/textarea-field'
import { useFieldText } from '@/components/forms/use-field-text'
import { RATING_SCORES } from '@/config/community'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format/number'
import { commentFormSchema } from '@/schemas/community.schema'

import { rateAction, submitCommentAction } from '../actions'

type Values = z.infer<typeof commentFormSchema>

export function CommentForm({ slug }: { readonly slug: string }) {
  const t = useTranslations('reviews')
  const fieldText = useFieldText()
  const [score, setScore] = useState<number | null>(null)
  const [formError, setFormError] = useState<string | undefined>()
  const [notice, setNotice] = useState<string | undefined>()
  const [pending, startTransition] = useTransition()

  const form = useForm<Values>({
    resolver: zodResolver(commentFormSchema),
    defaultValues: { authorName: '', body: '' },
  })
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = form

  const onValid = (values: Values) => {
    setFormError(undefined)
    setNotice(undefined)
    startTransition(async () => {
      if (score !== null) {
        const rated = await rateAction({ slug, score })
        if (!rated.ok) {
          setFormError(rated.error.message)
          return
        }
      }
      const result = await submitCommentAction({ slug, ...values })
      if (result.ok) {
        reset()
        setScore(null)
        setNotice(t('form.pending'))
      } else {
        applyActionError(result.error, form, setFormError)
      }
    })
  }

  return (
    <form
      id="review-form"
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onValid)(event)
      }}
      className="mt-7 flex flex-col gap-4 border border-rule bg-paper-raised p-6"
    >
      <h3 className="font-display text-[30px] font-bold">{t('form.title')}</h3>

      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1 text-base font-bold">{t('form.rating')}</legend>
        <div className="flex gap-2">
          {RATING_SCORES.map((value) => (
            <div key={value}>
              <input
                id={`score-${value}`}
                type="radio"
                name="score"
                value={value}
                checked={score === value}
                onChange={() => setScore(value)}
                className="peer sr-only"
              />
              <label
                htmlFor={`score-${value}`}
                className="block cursor-pointer p-1 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'block size-[22px] rounded-full border',
                    score !== null && value <= score ? 'border-gold bg-gold' : 'border-ink-meta',
                  )}
                />
                <span className="sr-only">{t('form.ratingOption', { score: value })}</span>
              </label>
            </div>
          ))}
          {score === null ? null : <span className="self-center">{formatNumber(score)}</span>}
        </div>
      </fieldset>

      <TextField
        id="comment-name"
        label={t('form.name')}
        autoComplete="name"
        error={fieldText(errors.authorName)}
        {...register('authorName')}
      />
      <TextareaField
        id="comment-body"
        label={t('form.body')}
        rows={4}
        error={fieldText(errors.body)}
        {...register('body')}
      />
      <FormAlert message={formError} />
      <div>
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-xs bg-teal px-6 font-bold text-paper hover:bg-teal-deep disabled:opacity-60"
        >
          {t('form.submit')}
        </button>
      </div>
      <p role="status" className="text-[15px] text-ink-meta">
        {notice ?? t('form.pending')}
      </p>
    </form>
  )
}
