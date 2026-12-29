'use client'

import 'quill/dist/quill.core.css'

import { useTranslations } from 'next-intl'
import Quill from 'quill'
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'

import { Button } from '@/components/ui/button'
import { adminMediaPath } from '@/config/media'
import { isHttpsUrl, type Delta, type DeltaOp } from '@/lib/editorial/body-delta'
import styles from '@styles/components/editor.module.css'

export interface BodyEditorApi {
  readonly insertImage: (mediaId: string, alt: string) => void
}

interface QuillEditorProps {
  /** Read once, when Quill starts. */
  readonly getInitialDelta: () => Delta
  readonly onChange: (delta: Delta) => void
  readonly onRequestImage: () => void
  readonly apiRef: Ref<BodyEditorApi>
}

interface ActiveFormats {
  readonly bold: boolean
  readonly italic: boolean
  readonly h2: boolean
  readonly h3: boolean
  readonly quote: boolean
  readonly link: boolean
}

const NO_FORMATS: ActiveFormats = {
  bold: false,
  italic: false,
  h2: false,
  h3: false,
  quote: false,
  link: false,
}

/** Only what the backend can store; pasted content is filtered to these as well. */
const FORMATS = ['bold', 'italic', 'link', 'header', 'blockquote', 'image', 'alt']

const toDelta = (contents: { ops: unknown }): Delta => ({ ops: contents.ops as DeltaOp[] })

function readFormats(quill: Quill): ActiveFormats {
  const range = quill.getSelection()
  if (range === null) return NO_FORMATS
  const format = quill.getFormat(range.index, range.length) as Record<string, unknown>
  return {
    bold: format.bold === true,
    italic: format.italic === true,
    h2: format.header === 2,
    h3: format.header === 3,
    quote: format.blockquote === true,
    link: typeof format.link === 'string',
  }
}

export function QuillEditor({
  getInitialDelta,
  onChange,
  onRequestImage,
  apiRef,
}: QuillEditorProps) {
  const t = useTranslations('adminEditor')
  const hostRef = useRef<HTMLDivElement>(null)
  const quillRef = useRef<Quill | null>(null)
  const rangeRef = useRef<{ index: number; length: number } | null>(null)
  const onChangeRef = useRef(onChange)
  const getInitialRef = useRef(getInitialDelta)
  const labelRef = useRef(t('bodyEditor.label'))
  const [active, setActive] = useState<ActiveFormats>(NO_FORMATS)
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [linkInvalid, setLinkInvalid] = useState(false)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    const host = hostRef.current
    if (host === null) return

    const surface = document.createElement('div')
    host.append(surface)
    const quill = new Quill(surface, { formats: FORMATS })
    quill.root.setAttribute('dir', 'rtl')
    quill.root.setAttribute('lang', 'fa')
    quill.root.setAttribute('role', 'textbox')
    quill.root.setAttribute('aria-multiline', 'true')
    quill.root.setAttribute('aria-label', labelRef.current)
    quill.setContents(
      getInitialRef.current().ops as unknown as Parameters<Quill['setContents']>[0],
      'silent',
    )
    quillRef.current = quill

    quill.on('text-change', () => {
      onChangeRef.current(toDelta(quill.getContents()))
      setActive(readFormats(quill))
    })
    quill.on('selection-change', (range) => {
      if (range !== null) setActive(readFormats(quill))
    })
    onChangeRef.current(toDelta(quill.getContents()))

    return () => {
      quillRef.current = null
      host.replaceChildren()
    }
  }, [])

  useImperativeHandle(
    apiRef,
    () => ({
      insertImage(mediaId, alt) {
        const quill = quillRef.current
        if (quill === null) return
        const range = quill.getSelection(true)
        let index = range === null ? Math.max(quill.getLength() - 1, 0) : range.index
        // An image is its own block: a line break before and after.
        quill.insertText(index, '\n', 'user')
        index += 1
        quill.insertEmbed(index, 'image', adminMediaPath(mediaId), 'user')
        quill.formatText(index, 1, 'alt', alt, 'user')
        quill.insertText(index + 1, '\n', 'user')
        quill.setSelection(index + 2, 0, 'silent')
      },
    }),
    [],
  )

  // Quill is an imperative editor; refs are only read when these event handlers run.
  const withSelection =
    (run: (quill: Quill, range: { index: number; length: number }) => void) => () => {
      // eslint-disable-next-line react-hooks/refs -- the callback runs only on a user event
      const quill = quillRef.current
      if (quill === null) return
      quill.focus()
      const range = quill.getSelection()
      if (range === null) return
      run(quill, range)
      setActive(readFormats(quill))
    }

  const toggleInline = (name: 'bold' | 'italic') =>
    withSelection((quill, range) => {
      const current = quill.getFormat(range.index, range.length)[name] === true
      quill.format(name, !current, 'user')
    })

  const toggleHeader = (level: 2 | 3) =>
    withSelection((quill, range) => {
      const current = quill.getFormat(range.index, range.length).header === level
      quill.format('header', current ? false : level, 'user')
    })

  const toggleQuote = withSelection((quill, range) => {
    const current = quill.getFormat(range.index, range.length).blockquote === true
    quill.format('blockquote', !current, 'user')
  })

  // eslint-disable-next-line react-hooks/refs
  const toggleLink = withSelection((quill, range) => {
    if (active.link) {
      quill.format('link', false, 'user')
      return
    }
    rangeRef.current = range
    setLinkUrl('')
    setLinkInvalid(false)
    setLinkOpen(true)
  })

  const applyLink = () => {
    const quill = quillRef.current
    const range = rangeRef.current
    if (quill === null || range === null) return
    if (!isHttpsUrl(linkUrl)) {
      setLinkInvalid(true)
      return
    }
    if (range.length > 0) {
      quill.formatText(range.index, range.length, 'link', linkUrl, 'user')
    } else {
      quill.insertText(range.index, linkUrl, 'link', linkUrl, 'user')
    }
    setLinkOpen(false)
    quill.focus()
  }

  return (
    <div className="flex flex-col">
      <span className="mb-2 font-bold">{t('bodyEditor.label')}</span>
      <div role="toolbar" aria-label={t('bodyEditor.toolbar')} className={styles.toolbar}>
        <Button variant="secondary" aria-pressed={active.bold} onClick={toggleInline('bold')}>
          {t('bodyEditor.bold')}
        </Button>
        <Button variant="secondary" aria-pressed={active.italic} onClick={toggleInline('italic')}>
          {t('bodyEditor.italic')}
        </Button>
        <Button variant="secondary" aria-pressed={active.h2} onClick={toggleHeader(2)}>
          {t('bodyEditor.h2')}
        </Button>
        <Button variant="secondary" aria-pressed={active.h3} onClick={toggleHeader(3)}>
          {t('bodyEditor.h3')}
        </Button>
        <Button variant="secondary" aria-pressed={active.quote} onClick={toggleQuote}>
          {t('bodyEditor.quote')}
        </Button>
        <Button variant="secondary" aria-pressed={active.link} onClick={toggleLink}>
          {t('bodyEditor.link')}
        </Button>
        <Button variant="secondary" onClick={onRequestImage}>
          {t('bodyEditor.image')}
        </Button>
      </div>
      {linkOpen ? (
        <div className="flex flex-wrap items-end gap-3 border border-b-0 border-ink-2 bg-paper-sunken p-2">
          <div className="flex min-w-64 flex-1 flex-col gap-1">
            <label htmlFor="link-url" className="font-bold">
              {t('bodyEditor.linkUrl')}
            </label>
            <input
              id="link-url"
              type="url"
              dir="ltr"
              value={linkUrl}
              aria-invalid={linkInvalid ? true : undefined}
              aria-describedby={linkInvalid ? 'link-url-error' : undefined}
              onChange={(event) => setLinkUrl(event.target.value)}
              className="min-h-11 rounded-xs border border-ink-2 bg-paper-raised px-3"
            />
            {linkInvalid ? (
              <p id="link-url-error" className="text-sm font-bold text-brick-text">
                {t('bodyEditor.linkInvalid')}
              </p>
            ) : null}
          </div>
          <Button onClick={applyLink}>{t('bodyEditor.linkApply')}</Button>
        </div>
      ) : null}
      <div ref={hostRef} className={styles.surface} />
    </div>
  )
}
