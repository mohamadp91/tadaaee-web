'use client'

/* eslint-disable @next/next/no-img-element -- media uses same-origin relay URLs */

import { zodResolver } from '@hookform/resolvers/zod'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState, useTransition } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { z } from 'zod'

import { useToast } from '@/components/feedback/toaster'
import { applyActionError } from '@/components/forms/apply-action-error'
import { FormAlert } from '@/components/forms/form-alert'
import { SelectField } from '@/components/forms/select-field'
import { TextField } from '@/components/forms/text-field'
import { TextareaField } from '@/components/forms/textarea-field'
import { useFieldText } from '@/components/forms/use-field-text'
import { Button } from '@/components/ui/button'
import { usePostTypeLabel } from '@/components/ui/post-type-label'
import { adminMediaPath } from '@/config/media'
import { POST_TYPES } from '@/config/post-types'
import { routes } from '@/config/routes'
import { bodyToDelta, deltaToBody, type Delta } from '@/lib/editorial/body-delta'
import { stanzasToText, textToStanzas } from '@/lib/editorial/poem-text'
import { suggestSlug } from '@/lib/format/slug'
import { bodySchema, postFormSchema } from '@/schemas/editorial.schema'
import type { AdminPost, AuthorOption, Body } from '@/types/editorial'

import { createPostAction, updatePostAction } from '../actions'

import { MediaDialog } from './media-dialog'
import type { BodyEditorApi } from './quill-editor'

type FormValues = z.infer<typeof postFormSchema>
function EditorLoading() {
  const t = useTranslations('adminEditor')
  return <p className="text-ink-2">{t('bodyEditor.loading')}</p>
}
const QuillEditor = dynamic(() => import('./quill-editor').then((module) => module.QuillEditor), {
  ssr: false,
  loading: () => <EditorLoading />,
})
const initialDeltaOf = (post: AdminPost | undefined): Delta =>
  post?.body.type === 'story' ? bodyToDelta(post.body) : { ops: [] }
const initialPoemOf = (post: AdminPost | undefined): string =>
  post?.body.type === 'poem' ? stanzasToText(post.body.stanzas) : ''

export function PostEditor({
  post,
  authors,
}: {
  readonly post: AdminPost | undefined
  readonly authors: readonly AuthorOption[]
}) {
  const t = useTranslations('adminEditor')
  const router = useRouter()
  const { notify } = useToast()
  const fieldText = useFieldText()
  const typeLabel = usePostTypeLabel()
  const isEdit = post !== undefined
  const [formError, setFormError] = useState<string>()
  const [conflict, setConflict] = useState(false)
  const [pending, startTransition] = useTransition()
  const [version, setVersion] = useState(post?.version ?? 1)
  const [slugTouched, setSlugTouched] = useState(isEdit)
  const [dialog, setDialog] = useState<'cover' | 'body' | null>(null)
  const [poemText, setPoemText] = useState(() => initialPoemOf(post))
  const deltaRef = useRef<Delta>(initialDeltaOf(post))
  const editorApi = useRef<BodyEditorApi | null>(null)
  const form = useForm<FormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: post?.title ?? '',
      slug: post?.slug ?? '',
      summary: post?.summary ?? '',
      postType: post?.postType ?? 'ravi',
      authorId: post?.authorId ?? authors[0]?.id ?? '',
      coverMediaId: post?.coverMediaId ?? '',
    },
  })
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = form
  const title = useWatch({ control, name: 'title' })
  const postType = useWatch({ control, name: 'postType' })
  const coverId = useWatch({ control, name: 'coverMediaId' })
  const isPoem = postType === 'shabahang'
  useEffect(() => {
    if (!slugTouched) setValue('slug', suggestSlug(title))
  }, [title, slugTouched, setValue])
  const typeOptions = POST_TYPES.filter(
    (type) => post === undefined || (post.type === 'poem') === (type === 'shabahang'),
  )
  const buildBody = (): Body | null => {
    const candidate: unknown = isPoem
      ? { version: 1, type: 'poem', stanzas: textToStanzas(poemText) }
      : deltaToBody(deltaRef.current)
    const parsed = bodySchema.safeParse(candidate)
    return parsed.success ? parsed.data : null
  }
  const onValid = (values: FormValues) => {
    setFormError(undefined)
    setConflict(false)
    const body = buildBody()
    if (body === null) {
      setFormError(t('invalidBody'))
      return
    }
    const fields = {
      title: values.title,
      slug: values.slug,
      summary: values.summary === '' ? null : values.summary,
      postType: values.postType,
      authorId: values.authorId,
      coverMediaId: values.coverMediaId === '' ? null : values.coverMediaId,
      body,
    }
    startTransition(async () => {
      const result =
        post === undefined
          ? await createPostAction(fields)
          : await updatePostAction({ id: post.id, version, ...fields })
      if (!result.ok) {
        if (result.error.code === 'CONTENT_VERSION_CONFLICT') setConflict(true)
        applyActionError(result.error, form, setFormError)
        return
      }
      notify('success', post === undefined ? t('created') : t('saved'))
      if (post === undefined) router.replace(routes.admin.editPost(result.data.id))
      else {
        setVersion(result.data.version)
        router.refresh()
      }
    })
  }
  return (
    <>
      <form
        noValidate
        onSubmit={(event) => {
          void handleSubmit(onValid)(event)
        }}
        className="flex flex-col gap-6"
      >
        <TextField
          id="post-title"
          label={t('fields.title')}
          error={fieldText(errors.title)}
          {...register('title')}
        />
        <TextField
          id="post-slug"
          label={t('fields.slug')}
          hint={t('fields.slugHint')}
          ltr
          error={fieldText(errors.slug)}
          {...register('slug', { onChange: () => setSlugTouched(true) })}
        />
        <TextareaField
          id="post-summary"
          label={t('fields.summary')}
          hint={t('fields.summaryHint', { max: 500 })}
          rows={3}
          error={fieldText(errors.summary)}
          {...register('summary')}
        />
        <SelectField
          id="post-type"
          label={t('fields.postType')}
          hint={isEdit ? t('fields.postTypeHint') : undefined}
          disabled={typeOptions.length === 1}
          error={fieldText(errors.postType)}
          {...register('postType')}
        >
          {typeOptions.map((type) => (
            <option key={type} value={type}>
              {typeLabel(type)}
            </option>
          ))}
        </SelectField>
        <SelectField
          id="post-author"
          label={t('fields.author')}
          hint={authors.length === 0 ? t('fields.noAuthors') : undefined}
          error={fieldText(errors.authorId)}
          {...register('authorId')}
        >
          <option value="" disabled>
            {t('fields.authorPlaceholder')}
          </option>
          {authors.map((author) => (
            <option key={author.id} value={author.id}>
              {author.name}
            </option>
          ))}
        </SelectField>
        <div className="flex flex-col gap-3">
          <span className="font-bold">{t('fields.cover')}</span>
          <input type="hidden" {...register('coverMediaId')} />
          {coverId === '' ? null : (
            <>
              <img src={adminMediaPath(coverId)} alt="" className="max-h-48 w-auto self-start" />
            </>
          )}
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setDialog('cover')}>
              {coverId === '' ? t('cover.choose') : t('cover.change')}
            </Button>
            {coverId === '' ? null : (
              <Button
                variant="secondary"
                onClick={() => setValue('coverMediaId', '', { shouldDirty: true })}
              >
                {t('cover.remove')}
              </Button>
            )}
          </div>
        </div>
        {isPoem ? (
          <TextareaField
            id="poem-body"
            label={t('poem.label')}
            hint={t('poem.hint')}
            rows={16}
            value={poemText}
            onChange={(event) => setPoemText(event.target.value)}
          />
        ) : (
          <QuillEditor
            getInitialDelta={() => deltaRef.current}
            onChange={(delta) => {
              deltaRef.current = delta
            }}
            onRequestImage={() => setDialog('body')}
            apiRef={editorApi}
          />
        )}
        <FormAlert message={formError} />
        {conflict ? (
          <div>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              {t('conflict.reload')}
            </Button>
          </div>
        ) : null}
        <div>
          <Button type="submit" disabled={pending}>
            {isEdit ? t('save') : t('create')}
          </Button>
        </div>
      </form>
      <MediaDialog
        open={dialog !== null}
        mode={dialog ?? 'body'}
        onClose={() => setDialog(null)}
        onSelect={(media, alt) => {
          if (dialog === 'cover') setValue('coverMediaId', media.id, { shouldDirty: true })
          else editorApi.current?.insertImage(media.id, alt)
        }}
      />
    </>
  )
}
