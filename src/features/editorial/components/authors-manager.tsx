'use client'

/* eslint-disable @next/next/no-img-element -- portrait previews use the same-origin media relay */

import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useId, useState, useTransition } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { z } from 'zod'

import { Modal } from '@/components/feedback/modal'
import { useToast } from '@/components/feedback/toaster'
import { applyActionError } from '@/components/forms/apply-action-error'
import { FormAlert } from '@/components/forms/form-alert'
import { SelectField } from '@/components/forms/select-field'
import { TextField } from '@/components/forms/text-field'
import { TextareaField } from '@/components/forms/textarea-field'
import { useFieldText } from '@/components/forms/use-field-text'
import { Button } from '@/components/ui/button'
import { adminMediaPath } from '@/config/media'
import { routes } from '@/config/routes'
import { suggestSlug } from '@/lib/format/slug'
import { authorFormSchema } from '@/schemas/directory.schema'
import type { Author } from '@/types/directory'
import type { AdminUser } from '@/types/user'

import { createAuthorAction, updateAuthorAction } from '../actions'

import { MediaDialog } from './media-dialog'

type DialogState = { readonly kind: 'create' } | { readonly kind: 'edit'; readonly author: Author }
type Values = z.input<typeof authorFormSchema>
type ParsedValues = z.output<typeof authorFormSchema>
const headerCell = 'border-b border-ink px-3 py-3 text-start font-bold'
const cell = 'border-b border-rule px-3 py-3 align-middle'

export function AuthorsManager({
  authors,
  users,
  nextCursor,
}: {
  readonly authors: readonly Author[]
  readonly users: readonly AdminUser[]
  readonly nextCursor: string | null
}) {
  const t = useTranslations('adminAuthors')
  const router = useRouter()
  const { notify } = useToast()
  const titleId = useId()
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const saved = (message: string) => {
    setDialog(null)
    notify('success', message)
    router.refresh()
  }
  return (
    <>
      <div>
        <Button onClick={() => setDialog({ kind: 'create' })}>{t('create')}</Button>
      </div>
      {authors.length === 0 ? (
        <p>{t('empty')}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start">
            <caption className="sr-only">{t('caption')}</caption>
            <thead>
              <tr>
                <th scope="col" className={headerCell}>
                  {t('columns.name')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('columns.teamTitle')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('columns.user')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('columns.actions')}
                </th>
              </tr>
            </thead>
            <tbody>
              {authors.map((author) => (
                <tr key={author.id}>
                  <th scope="row" className={`${cell} text-start font-normal`}>
                    <span className="block font-bold">{author.name}</span>
                    <span dir="ltr" className="block text-sm text-ink-2">
                      {author.slug}
                    </span>
                  </th>
                  <td className={cell}>{author.teamTitle}</td>
                  <td className={cell}>
                    {users.find((user) => user.id === author.userId)?.displayName ?? t('noUser')}
                  </td>
                  <td className={cell}>
                    <Button variant="secondary" onClick={() => setDialog({ kind: 'edit', author })}>
                      {t('edit')}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {nextCursor === null ? null : (
        <Link
          href={`${routes.admin.authors()}?cursor=${encodeURIComponent(nextCursor)}`}
          className="font-bold text-teal underline underline-offset-4"
        >
          {t('next')}
        </Link>
      )}
      <Modal open={dialog !== null} onClose={() => setDialog(null)} labelledBy={titleId}>
        <h2 id={titleId} className="text-2xl">
          {dialog?.kind === 'edit' ? t('dialog.editTitle') : t('dialog.createTitle')}
        </h2>
        {dialog === null ? null : (
          <AuthorForm
            key={dialog.kind === 'edit' ? dialog.author.id : 'new'}
            author={dialog.kind === 'edit' ? dialog.author : undefined}
            users={users}
            onCancel={() => setDialog(null)}
            onSaved={() =>
              saved(dialog.kind === 'edit' ? t('toasts.updated') : t('toasts.created'))
            }
          />
        )}
      </Modal>
    </>
  )
}

function AuthorForm({
  author,
  users,
  onCancel,
  onSaved,
}: {
  readonly author: Author | undefined
  readonly users: readonly AdminUser[]
  readonly onCancel: () => void
  readonly onSaved: () => void
}) {
  const t = useTranslations('adminAuthors')
  const fieldText = useFieldText()
  const [formError, setFormError] = useState<string>()
  const [slugTouched, setSlugTouched] = useState(author !== undefined)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [pending, startTransition] = useTransition()
  const form = useForm<Values, unknown, ParsedValues>({
    resolver: zodResolver(authorFormSchema),
    defaultValues: {
      name: author?.name ?? '',
      slug: author?.slug ?? '',
      bio: author?.bio ?? '',
      portraitMediaId: author?.portraitMediaId ?? '',
      teamTitle: author?.teamTitle ?? '',
      teamOrder: String(author?.teamOrder ?? 0),
      userId: author?.userId ?? '',
    },
  })
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = form
  const name = useWatch({ control, name: 'name' })
  const portraitId = useWatch({ control, name: 'portraitMediaId' })
  useEffect(() => {
    if (!slugTouched) setValue('slug', suggestSlug(name))
  }, [name, slugTouched, setValue])
  const onValid = (values: ParsedValues) => {
    setFormError(undefined)
    const payload = {
      name: values.name,
      slug: values.slug,
      bio: values.bio === '' ? null : values.bio,
      portraitMediaId: values.portraitMediaId === '' ? null : values.portraitMediaId,
      teamTitle: values.teamTitle === '' ? null : values.teamTitle,
      teamOrder: Number(values.teamOrder),
      userId: values.userId === '' ? null : values.userId,
    }
    startTransition(async () => {
      const result =
        author === undefined
          ? await createAuthorAction(payload)
          : await updateAuthorAction({ id: author.id, ...payload })
      if (result.ok) onSaved()
      else applyActionError(result.error, form, setFormError)
    })
  }
  return (
    <>
      <form
        noValidate
        onSubmit={(event) => {
          void handleSubmit(onValid)(event)
        }}
        className="flex flex-col gap-5"
      >
        <TextField
          id="author-name"
          label={t('fields.name')}
          error={fieldText(errors.name)}
          {...register('name')}
        />
        <TextField
          id="author-slug"
          label={t('fields.slug')}
          ltr
          error={fieldText(errors.slug)}
          {...register('slug', { onChange: () => setSlugTouched(true) })}
        />
        <TextareaField
          id="author-bio"
          label={t('fields.bio')}
          hint={t('fields.bioHint', { max: 5000 })}
          rows={5}
          error={fieldText(errors.bio)}
          {...register('bio')}
        />
        <div className="flex flex-col gap-3">
          <span className="font-bold">{t('fields.portrait')}</span>
          <input type="hidden" {...register('portraitMediaId')} />
          {portraitId === '' ? null : (
            <img
              src={adminMediaPath(portraitId)}
              alt=""
              className="size-32 self-start object-cover"
            />
          )}
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setPickerOpen(true)}>
              {portraitId === '' ? t('portrait.choose') : t('portrait.change')}
            </Button>
            {portraitId === '' ? null : (
              <Button
                variant="secondary"
                onClick={() => setValue('portraitMediaId', '', { shouldDirty: true })}
              >
                {t('portrait.remove')}
              </Button>
            )}
          </div>
        </div>
        <TextField
          id="author-teamTitle"
          label={t('fields.teamTitle')}
          hint={t('fields.teamTitleHint')}
          error={fieldText(errors.teamTitle)}
          {...register('teamTitle')}
        />
        <TextField
          id="author-teamOrder"
          label={t('fields.teamOrder')}
          inputMode="numeric"
          ltr
          error={fieldText(errors.teamOrder)}
          {...register('teamOrder')}
        />
        <SelectField
          id="author-user"
          label={t('fields.user')}
          hint={t('fields.userHint')}
          error={fieldText(errors.userId)}
          {...register('userId')}
        >
          <option value="">{t('noUser')}</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.displayName} ({user.email})
            </option>
          ))}
        </SelectField>
        <FormAlert message={formError} />
        <div className="flex flex-wrap gap-4">
          <Button variant="secondary" onClick={onCancel}>
            {t('dialog.cancel')}
          </Button>
          <Button type="submit" disabled={pending}>
            {t('dialog.save')}
          </Button>
        </div>
      </form>
      <MediaDialog
        open={pickerOpen}
        mode="portrait"
        onClose={() => setPickerOpen(false)}
        onSelect={(media) => setValue('portraitMediaId', media.id, { shouldDirty: true })}
      />
    </>
  )
}
