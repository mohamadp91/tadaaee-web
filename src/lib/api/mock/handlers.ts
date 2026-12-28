import 'server-only'

import { isPostType, POST_TYPES, type PostType } from '@/config/post-types'
import { highlightRanges, normalizeFa } from '@/lib/format/normalize-fa'
import type { PostDetail } from '@/schemas/post.schema'

import { errorResponse, successResponse } from './envelope'
import { plainTextOf, POSTS, SLUG_HISTORY } from './fixtures/posts'
import { SETTINGS } from './fixtures/settings'

export interface MockContext {
  readonly path: string
  readonly url: URL
}
export type MockHandler = (context: MockContext, match: RegExpExecArray) => Response

const DEFAULT_LIMIT = 12
const MAX_LIMIT = 50

const encodeCursor = (offset: number) => Buffer.from(String(offset)).toString('base64url')
function decodeCursor(cursor: string | null): number | null {
  if (cursor === null) return 0
  const text = Buffer.from(cursor, 'base64url').toString()
  return /^\d{1,6}$/.test(text) ? Number(text) : null
}

function limitOf(url: URL): number {
  const raw = Number(url.searchParams.get('limit') ?? DEFAULT_LIMIT)
  return Number.isInteger(raw) && raw >= 1 ? Math.min(raw, MAX_LIMIT) : DEFAULT_LIMIT
}

const invalid = (path: string, field: string, message: string) =>
  errorResponse(path, {
    status: 400,
    code: 'VALIDATION_ERROR',
    message: 'اطلاعات واردشده معتبر نیست.',
    details: [{ field, code: 'invalid', message }],
  })

function toListItem(post: PostDetail) {
  const {
    contentHtml,
    media,
    createdAt,
    updatedAt,
    seoTitle,
    seoDescription,
    seoKeywords,
    reviews,
    ...item
  } = post
  void [contentHtml, media, createdAt, updatedAt, seoTitle, seoDescription, seoKeywords, reviews]
  return item
}

const newest = [...POSTS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
const popular = [...POSTS].sort(
  (a, b) => b.ratingAverage - a.ratingAverage || b.ratingCount - a.ratingCount,
)

function page<T>(items: readonly T[], offset: number, limit: number) {
  const slice = items.slice(offset, offset + limit)
  const next = offset + limit
  return {
    items: slice,
    nextCursor: next < items.length ? encodeCursor(next) : null,
    hasNextPage: next < items.length,
  }
}

export const handlers: ReadonlyArray<{ method: string; pattern: RegExp; handler: MockHandler }> = [
  {
    method: 'GET',
    pattern: /^\/health\/live$/,
    handler: ({ path }) =>
      successResponse(
        path,
        { status: 'up' },
        { code: 'SERVICE_ALIVE', message: 'سرویس فعال است.' },
      ),
  },
  {
    method: 'GET',
    pattern: /^\/health\/ready$/,
    handler: ({ path }) =>
      successResponse(
        path,
        { status: 'ready' },
        {
          code: 'SERVICE_READY',
          message: 'سرویس آمادهٔ پذیرش درخواست است.',
        },
      ),
  },
  {
    method: 'GET',
    pattern: /^\/settings\/public$/,
    handler: ({ path }) => successResponse(path, SETTINGS),
  },
  {
    method: 'GET',
    pattern: /^\/posts\/counts$/,
    handler: ({ path }) => {
      const counts = Object.fromEntries(
        POST_TYPES.map((type) => [type, POSTS.filter((post) => post.type === type).length]),
      )
      return successResponse(path, { counts })
    },
  },
  {
    method: 'GET',
    pattern: /^\/posts\/(newest|popular)$/,
    handler: ({ path, url }, match) =>
      successResponse(path, {
        items: (match[1] === 'newest' ? newest : popular).slice(0, limitOf(url)).map(toListItem),
      }),
  },
  {
    method: 'GET',
    pattern: /^\/posts$/,
    handler: ({ path, url }) => {
      const offset = decodeCursor(url.searchParams.get('cursor'))
      if (offset === null) return invalid(path, 'cursor', 'مقدار نشانگر صفحه معتبر نیست.')

      const type = url.searchParams.get('type')
      if (type !== null && !isPostType(type)) return invalid(path, 'type', 'نوع نوشته معتبر نیست.')
      const author = url.searchParams.get('authorSlug')
      const q = normalizeFa(url.searchParams.get('q') ?? '')

      const base = url.searchParams.get('sort') === 'popular' ? popular : newest
      const filtered = base.filter(
        (post) =>
          (type === null || post.type === type) &&
          (author === null || (author === 'alireza-khosravani' && post.author.id === 'u4')) &&
          (q === '' || plainTextOf(post).includes(q)),
      )
      return successResponse(path, page(filtered.map(toListItem), offset, limitOf(url)))
    },
  },
  {
    method: 'GET',
    pattern: /^\/posts\/([a-z]+)\/([^/]+)$/,
    handler: ({ path }, match) => {
      const type = match[1] ?? ''
      const slug = decodeURIComponent(match[2] ?? '')
      const canonical = SLUG_HISTORY[`${type}/${slug}`] ?? slug
      const post = POSTS.find((item) => item.type === type && item.slug === canonical)
      if (post === undefined) {
        return errorResponse(path, {
          status: 404,
          code: 'NOT_FOUND',
          message: 'مورد درخواستی پیدا نشد.',
        })
      }
      return successResponse(path, post)
    },
  },
  {
    method: 'GET',
    pattern: /^\/search$/,
    handler: ({ path, url }) => {
      const query = url.searchParams.get('q') ?? ''
      if (normalizeFa(query).length < 2) return invalid(path, 'q', 'متن جستجو کوتاه است.')
      const offset = decodeCursor(url.searchParams.get('cursor'))
      if (offset === null) return invalid(path, 'cursor', 'مقدار نشانگر صفحه معتبر نیست.')
      const type = url.searchParams.get('type') as PostType | null
      if (type !== null && !isPostType(type)) return invalid(path, 'type', 'نوع نوشته معتبر نیست.')

      const matches = newest.filter((post) => plainTextOf(post).includes(normalizeFa(query)))
      const counts: Partial<Record<PostType, number>> = {}
      for (const post of matches) counts[post.type] = (counts[post.type] ?? 0) + 1

      const visible = matches.filter((post) => type === null || post.type === type)
      const withSnippet = visible.map((post) => {
        const text = post.contentHtml
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
        const first = highlightRanges(text, query)[0]
        const from = Math.max(0, (first?.start ?? 0) - 50)
        return {
          ...toListItem(post),
          snippet: `${from > 0 ? '… ' : ''}${text.slice(from, from + 150)} …`,
        }
      })
      return successResponse(path, {
        ...page(withSnippet, offset, limitOf(url)),
        total: visible.length,
        counts,
      })
    },
  },
  {
    method: 'GET',
    pattern: /^\/quote\/weekly$/,
    handler: ({ path }) =>
      successResponse(path, {
        text: 'خانه جایی است که شب، چراغش را کسی خاموش نکرده باشد.',
        post: { type: 'ravi', slug: 'the-third-window', title: 'پنجرهٔ سوم' },
      }),
  },
]
