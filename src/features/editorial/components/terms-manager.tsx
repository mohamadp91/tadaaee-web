'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useId, useState, useTransition } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { z } from 'zod'

import { ConfirmDialog } from '@/components/feedback/confirm-dialog'
import { Modal } from '@/components/feedback/modal'
import { useToast } from '@/components/feedback/toaster'
import { applyActionError } from '@/components/forms/apply-action-error'
import { FormAlert } from '@/components/forms/form-alert'
import { TextField } from '@/components/forms/text-field'
import { useFieldText } from '@/components/forms/use-field-text'
import { Button } from '@/components/ui/button'
import { suggestSlug } from '@/lib/format/slug'
import { termFormSchema } from '@/schemas/directory.schema'
import type { Term, TermKind } from '@/types/directory'

import { createTermAction, deleteTermAction, updateTermAction } from '../actions'

type DialogState = { readonly mode: 'create' } | { readonly mode: 'edit'; readonly term: Term }
type Values = z.infer<typeof termFormSchema>
const headerCell = 'border-b border-ink px-3 py-3 text-start font-bold'
const cell = 'border-b border-rule px-3 py-3 align-middle'

export function TermsManager({
  kind,
  terms,
}: {
  readonly kind: TermKind
  readonly terms: readonly Term[]
}) {
  const t = useTranslations('adminTaxonomy')
  const router = useRouter()
  const { notify } = useToast()
  const titleId = useId()
  const headingId = useId()
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const [deleting, setDeleting] = useState<Term | null>(null)
  const [pending, startTransition] = useTransition()
  const isCategory = kind === 'category'
  const title = isCategory ? t('categories.title') : t('tags.title')
  const caption = isCategory ? t('categories.caption') : t('tags.caption')
  const createLabel = isCategory ? t('categories.create') : t('tags.create')
  const empty = isCategory ? t('categories.empty') : t('tags.empty')
  const dialogTitle =
    dialog?.mode === 'edit'
      ? isCategory
        ? t('categories.editTitle')
        : t('tags.editTitle')
      : isCategory
        ? t('categories.createTitle')
        : t('tags.createTitle')
  const saved = (message: string) => {
    setDialog(null)
    notify('success', message)
    router.refresh()
  }
  const remove = () => {
    const target = deleting
    if (target === null) return
    startTransition(async () => {
      const result = await deleteTermAction({ kind, id: target.id })
      setDeleting(null)
      if (result.ok) {
        notify('success', t('toasts.deleted'))
        router.refresh()
      } else notify('error', result.error.message)
    })
  }
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id={headingId} className="text-3xl">
          {title}
        </h2>
        <Button onClick={() => setDialog({ mode: 'create' })}>{createLabel}</Button>
      </div>
      {terms.length === 0 ? (
        <p>{empty}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start">
            <caption className="sr-only">{caption}</caption>
            <thead>
              <tr>
                <th scope="col" className={headerCell}>
                  {t('columns.name')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('columns.slug')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('columns.actions')}
                </th>
              </tr>
            </thead>
            <tbody>
              {terms.map((term) => (
                <tr key={term.id}>
                  <th scope="row" className={`${cell} text-start font-bold`}>
                    {term.name}
                  </th>
                  <td dir="ltr" className={`${cell} text-start`}>
                    {term.slug}
                  </td>
                  <td className={cell}>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="secondary" onClick={() => setDialog({ mode: 'edit', term })}>
                        {t('edit')}
                      </Button>
                      <Button variant="secondary" onClick={() => setDeleting(term)}>
                        {t('delete')}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal open={dialog !== null} onClose={() => setDialog(null)} labelledBy={titleId}>
        <h3 id={titleId} className="text-2xl">
          {dialogTitle}
        </h3>
        {dialog === null ? null : (
          <TermForm
            key={dialog.mode === 'edit' ? dialog.term.id : 'new'}
            kind={kind}
            term={dialog.mode === 'edit' ? dialog.term : undefined}
            onCancel={() => setDialog(null)}
            onSaved={() =>
              saved(dialog.mode === 'edit' ? t('toasts.updated') : t('toasts.created'))
            }
          />
        )}
      </Modal>
      <ConfirmDialog
        open={deleting !== null}
        title={t('deleteDialog.title')}
        body={t('deleteDialog.body')}
        confirmLabel={t('delete')}
        cancelLabel={t('dialog.cancel')}
        pending={pending}
        onConfirm={remove}
        onCancel={() => setDeleting(null)}
      />
    </section>
  )
}

function TermForm({
  kind,
  term,
  onCancel,
  onSaved,
}: {
  readonly kind: TermKind
  readonly term: Term | undefined
  readonly onCancel: () => void
  readonly onSaved: () => void
}) {
  const t = useTranslations('adminTaxonomy')
  const fieldText = useFieldText()
  const [formError, setFormError] = useState<string>()
  const [slugTouched, setSlugTouched] = useState(term !== undefined)
  const [pending, startTransition] = useTransition()
  const form = useForm<Values>({
    resolver: zodResolver(termFormSchema),
    defaultValues: { name: term?.name ?? '', slug: term?.slug ?? '' },
  })
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = form
  const name = useWatch({ control, name: 'name' })
  useEffect(() => {
    if (!slugTouched) setValue('slug', suggestSlug(name))
  }, [name, slugTouched, setValue])
  const onValid = (values: Values) => {
    setFormError(undefined)
    startTransition(async () => {
      const result =
        term === undefined
          ? await createTermAction({ kind, ...values })
          : await updateTermAction({ kind, id: term.id, ...values })
      if (result.ok) onSaved()
      else applyActionError(result.error, form, setFormError)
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
        id={`term-name-${kind}`}
        label={t('fields.name')}
        error={fieldText(errors.name)}
        {...register('name')}
      />
      <TextField
        id={`term-slug-${kind}`}
        label={t('fields.slug')}
        ltr
        error={fieldText(errors.slug)}
        {...register('slug', { onChange: () => setSlugTouched(true) })}
      />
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
  )
}
