import { publicMediaPath } from '@/config/media'
import type { PostDetail, PostListItem } from '@/schemas/post.schema'
import type { RawDetail, RawItem } from '@/schemas/public-content.schema'
import type { Body } from '@/types/editorial'

type StoryBody = Extract<Body, { type: 'story' }>
type Spans = Extract<StoryBody['blocks'][number], { type: 'paragraph' }>['content']

interface Rating {
  readonly average: number
  readonly count: number
}

const NO_DATE = '1970-01-01T00:00:00.000Z'
const WORDS_PER_MINUTE = 200

const ENTITIES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

const escapeHtml = (text: string): string =>
  text.replace(/[&<>"']/g, (char) => ENTITIES[char] ?? char)

/**
 * Spans to HTML. Italic is dropped on purpose: Persian typesetting has no italics (contract 7.5)
 * and the sanitizer allows no <em>. Links are https only (the backend guarantees it).
 */
function spansToHtml(spans: Spans): string {
  return spans
    .map((span) => {
      let html = escapeHtml(span.text).replaceAll('\n', '<br>')
      if (span.marks?.includes('bold') === true) html = `<strong>${html}</strong>`
      if (span.href !== undefined) html = `<a href="${escapeHtml(span.href)}">${html}</a>`
      return html
    })
    .join('')
}

/** Backend body to the HTML the post components render. Every text node is escaped here. */
export function bodyToHtml(body: Body): string {
  if (body.type === 'poem') {
    return body.stanzas
      .map((stanza) => `<p class="poem-free">${stanza.lines.map(escapeHtml).join('<br>')}</p>`)
      .join('')
  }
  return body.blocks
    .map((block) => {
      switch (block.type) {
        case 'paragraph':
          return `<p>${spansToHtml(block.content)}</p>`
        case 'quote':
          return `<blockquote><p>${spansToHtml(block.content)}</p></blockquote>`
        case 'heading':
          return `<h${block.level}>${spansToHtml(block.content)}</h${block.level}>`
        case 'image': {
          const caption =
            block.caption === undefined
              ? ''
              : `<figcaption>${escapeHtml(block.caption)}</figcaption>`
          return `<figure><img src="${publicMediaPath(block.mediaId)}" alt="${escapeHtml(block.alt)}">${caption}</figure>`
        }
      }
    })
    .join('')
}

export function readingMinutes(body: Body): number {
  const text =
    body.type === 'poem'
      ? body.stanzas.flatMap((stanza) => stanza.lines).join(' ')
      : body.blocks
          .flatMap((block) =>
            block.type === 'image' ? [] : block.content.map((span) => span.text),
          )
          .join(' ')
  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))
}

const coverOf = (id: string | null): PostListItem['cover'] =>
  id === null
    ? null
    : { id, kind: 'image', url: publicMediaPath(id), mimeType: 'image/jpeg', sizeBytes: 0 }

/** The backend has one author name; the view type has two parts, so the second stays empty. */
export function toPostListItem(raw: RawItem, rating?: Rating): PostListItem {
  return {
    id: raw.id,
    type: raw.postType,
    slug: raw.slug,
    title: raw.title,
    subtitle: null,
    excerpt: raw.summary,
    author: { id: raw.authorSlug, firstName: raw.authorName, lastName: '' },
    contentAuthor: null,
    cover: coverOf(raw.coverMediaId),
    mediaKinds: [],
    publishedAt: raw.publishedAt ?? NO_DATE,
    updatedAt: null,
    ratingAverage: rating?.average ?? 0,
    ratingCount: rating?.count ?? 0,
    readingMinutes: null,
    terms: raw.terms,
  }
}

export function toPostDetail(raw: RawDetail, rating?: Rating): PostDetail {
  const item = toPostListItem(raw, rating)
  return {
    ...item,
    readingMinutes: readingMinutes(raw.body),
    contentHtml: bodyToHtml(raw.body),
    media: [],
    createdAt: item.publishedAt,
    updatedAt: item.publishedAt,
    seoTitle: null,
    seoDescription: raw.summary,
    seoKeywords: raw.terms.map((term) => term.name),
    reviews: [],
  }
}
