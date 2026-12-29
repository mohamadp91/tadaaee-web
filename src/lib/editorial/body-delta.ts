import { adminMediaPath } from '@/config/media'
import type { Body } from '@/types/editorial'

type StoryBody = Extract<Body, { type: 'story' }>
type Block = StoryBody['blocks'][number]
type TextBlock = Exclude<Block, { type: 'image' }>
type Span = TextBlock['content'][number]

interface DeltaAttributes {
  bold?: boolean
  italic?: boolean
  link?: string
  header?: number
  blockquote?: boolean
  alt?: string
}

export interface DeltaOp {
  insert: string | { image: string }
  attributes?: DeltaAttributes
}

export interface Delta {
  ops: DeltaOp[]
}

const MEDIA_SRC = /\/api\/admin\/media\/([0-9a-f-]{36})\/file(?:[?#].*)?$/i
const MAX_SPAN_LENGTH = 5000

export function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

/** Backend story body to Quill. Image captions are not representable and are not carried over. */
export function bodyToDelta(body: StoryBody): Delta {
  const ops: DeltaOp[] = []
  for (const block of body.blocks) {
    if (block.type === 'image') {
      ops.push({ insert: { image: adminMediaPath(block.mediaId) }, attributes: { alt: block.alt } })
      ops.push({ insert: '\n' })
      continue
    }
    for (const span of block.content) {
      const attributes: DeltaAttributes = {}
      if (span.marks?.includes('bold') === true) attributes.bold = true
      if (span.marks?.includes('italic') === true) attributes.italic = true
      if (span.href !== undefined) attributes.link = span.href
      const text = span.text.replaceAll('\n', ' ')
      ops.push(Object.keys(attributes).length > 0 ? { insert: text, attributes } : { insert: text })
    }
    const line: DeltaAttributes = {}
    if (block.type === 'heading') line.header = block.level
    if (block.type === 'quote') line.blockquote = true
    ops.push(Object.keys(line).length > 0 ? { insert: '\n', attributes: line } : { insert: '\n' })
  }
  return { ops }
}

/** Quill to the backend story body. Empty lines are dropped; formats the backend lacks are ignored. */
export function deltaToBody(delta: Delta): StoryBody {
  const blocks: Block[] = []
  let spans: Span[] = []

  const addText = (text: string, attributes: DeltaAttributes | undefined) => {
    for (let start = 0; start < text.length; start += MAX_SPAN_LENGTH) {
      const chunk = text.slice(start, start + MAX_SPAN_LENGTH)
      const marks: ('bold' | 'italic')[] = []
      if (attributes?.bold === true) marks.push('bold')
      if (attributes?.italic === true) marks.push('italic')
      const href =
        typeof attributes?.link === 'string' && isHttpsUrl(attributes.link)
          ? attributes.link
          : undefined

      const previous = spans.at(-1)
      const sameStyle =
        previous !== undefined &&
        previous.href === href &&
        (previous.marks ?? []).join() === marks.join() &&
        previous.text.length + chunk.length <= MAX_SPAN_LENGTH
      if (previous !== undefined && sameStyle) {
        previous.text += chunk
      } else {
        spans.push({
          text: chunk,
          ...(marks.length > 0 ? { marks } : {}),
          ...(href === undefined ? {} : { href }),
        })
      }
    }
  }

  const finishLine = (attributes: DeltaAttributes | undefined) => {
    const content = spans
    spans = []
    if (content.every((span) => span.text.trim() === '')) return
    if (attributes?.header !== undefined) {
      blocks.push({ type: 'heading', level: attributes.header >= 3 ? 3 : 2, content })
    } else if (attributes?.blockquote === true) {
      blocks.push({ type: 'quote', content })
    } else {
      blocks.push({ type: 'paragraph', content })
    }
  }

  for (const op of delta.ops) {
    if (typeof op.insert !== 'string') {
      const mediaId = MEDIA_SRC.exec(op.insert.image)?.[1]
      if (mediaId !== undefined) {
        finishLine(undefined)
        blocks.push({ type: 'image', mediaId, alt: (op.attributes?.alt ?? '').slice(0, 300) })
      }
      continue
    }
    const parts = op.insert.split('\n')
    parts.forEach((part, index) => {
      addText(part, op.attributes)
      if (index < parts.length - 1) finishLine(op.attributes)
    })
  }
  finishLine(undefined)

  return { version: 1, type: 'story', blocks }
}
