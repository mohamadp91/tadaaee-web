'use client'

import { useTranslations } from 'next-intl'
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
} from 'react'

import { Modal } from '@/components/feedback/modal'
import { TextField } from '@/components/forms/text-field'
import { Button } from '@/components/ui/button'
import { adminMediaPath, MEDIA_MAX_BYTES, MEDIA_MIME_TYPES } from '@/config/media'
import { uploadImage, type UploadResult } from '@/lib/upload/upload-image'
import type { MediaItem } from '@/types/editorial'

import { listMediaAction } from '../actions'

interface MediaDialogProps {
  readonly open: boolean
  readonly mode: 'cover' | 'body' | 'portrait'
  readonly onClose: () => void
  readonly onSelect: (media: MediaItem, alt: string) => void
}

export function MediaDialog({ open, mode, onClose, onSelect }: MediaDialogProps) {
  const t = useTranslations('adminEditor')
  const titleId = useId()
  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} variant="wide">
      <div className="flex items-center justify-between gap-4">
        <h2 id={titleId} className="text-2xl">
          {t('media.title')}
        </h2>
        <Button variant="secondary" onClick={onClose}>
          {t('media.close')}
        </Button>
      </div>
      <MediaLibrary
        mode={mode}
        onSelect={(media, alt) => {
          onSelect(media, alt)
          onClose()
        }}
      />
    </Modal>
  )
}

const MEGABYTE = 1024 * 1024

function MediaLibrary({
  mode,
  onSelect,
}: {
  readonly mode: 'cover' | 'body' | 'portrait'
  readonly onSelect: (media: MediaItem, alt: string) => void
}) {
  const t = useTranslations('adminEditor')
  const [items, setItems] = useState<readonly MediaItem[]>([])
  const [cursor, setCursor] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(false)
  const [error, setError] = useState<string | undefined>()
  const [selected, setSelected] = useState<MediaItem | null>(null)
  const [alt, setAlt] = useState('')
  const [uploading, setUploading] = useState(false)
  const [loading, startLoading] = useTransition()
  const fileInput = useRef<HTMLInputElement>(null)

  const load = useCallback((next: string | undefined) => {
    startLoading(async () => {
      const result = await listMediaAction(next === undefined ? {} : { cursor: next })
      if (!result.ok) {
        setError(result.error.message)
        return
      }
      setError(undefined)
      setItems((previous) =>
        next === undefined ? result.data.items : [...previous, ...result.data.items],
      )
      setCursor(result.data.nextCursor)
      setHasMore(result.data.hasNextPage)
    })
  }, [])

  useEffect(() => {
    load(undefined)
  }, [load])

  const pick = (media: MediaItem) => {
    setSelected(media)
    setAlt(media.alt)
  }

  const uploadMessage = (result: Extract<UploadResult, { ok: false }>): string => {
    if (result.message !== undefined) return result.message
    switch (result.code) {
      case 'tooLarge':
        return t('media.errors.tooLarge', { max: MEDIA_MAX_BYTES / MEGABYTE })
      case 'unsupportedType':
        return t('media.errors.unsupportedType')
      default:
        return t('media.errors.failed')
    }
  }

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file === undefined) return
    setUploading(true)
    setError(undefined)
    const result = await uploadImage(file)
    setUploading(false)
    if (!result.ok) {
      setError(uploadMessage(result))
      return
    }
    setItems((previous) => [result.media, ...previous])
    pick(result.media)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-4">
        <input
          ref={fileInput}
          type="file"
          accept={MEDIA_MIME_TYPES.join(',')}
          hidden
          onChange={(event) => void onFile(event)}
        />
        <Button disabled={uploading} onClick={() => fileInput.current?.click()}>
          {uploading ? t('media.uploading') : t('media.upload')}
        </Button>
        <p className="text-sm text-ink-2">
          {t('media.limits', { max: MEDIA_MAX_BYTES / MEGABYTE })}
        </p>
      </div>

      <div role="alert">
        {error === undefined ? null : <p className="font-bold text-brick-text">{error}</p>}
      </div>

      {items.length === 0 && !loading ? (
        <p>{t('media.empty')}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                aria-label={t('media.item', { n: index + 1 })}
                aria-pressed={selected?.id === item.id}
                onClick={() => pick(item)}
                className="block w-full border-2 border-transparent aria-pressed:border-teal"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- same-origin relay URL, not an optimizable asset */}
                <img
                  src={adminMediaPath(item.id)}
                  alt=""
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      {hasMore ? (
        <div>
          <Button variant="secondary" disabled={loading} onClick={() => load(cursor ?? undefined)}>
            {t('media.more')}
          </Button>
        </div>
      ) : null}

      {selected === null ? null : (
        <div className="flex flex-col gap-4 border-t border-rule pt-5">
          {mode === 'body' ? (
            <TextField
              id="media-alt"
              label={t('media.alt')}
              hint={t('media.altHint')}
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              maxLength={300}
            />
          ) : null}
          <div>
            <Button
              disabled={mode === 'body' && alt.trim() === ''}
              onClick={() => onSelect(selected, alt.trim())}
            >
              {mode === 'body'
                ? t('media.insert')
                : mode === 'cover'
                  ? t('media.use')
                  : t('media.usePortrait')}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
