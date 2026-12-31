import { z } from 'zod'

import { POST_TYPES } from '@/config/post-types'
import { vKey } from '@/lib/i18n/validation-message'

import { requiredText } from './primitives'

export const postTypeSchema = z.enum(POST_TYPES)
export const postStatusSchema = z.enum(['draft', 'published', 'archived'])
export const bodyKindSchema = z.enum(['story', 'poem'])

/* Body: mirrors the backend (src/api/editorial/domain/body.ts). */
const spanSchema = z.object({
  text: z.string().min(1).max(5000),
  marks: z
    .array(z.enum(['bold', 'italic']))
    .max(2)
    .optional(),
  href: z.string().max(2048).optional(),
})
const spansSchema = z.array(spanSchema).min(1).max(500)

const blockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('paragraph'), content: spansSchema }),
  z.object({ type: z.literal('quote'), content: spansSchema }),
  z.object({
    type: z.literal('heading'),
    level: z.union([z.literal(2), z.literal(3)]),
    content: spansSchema,
  }),
  z.object({
    type: z.literal('image'),
    mediaId: z.uuid(),
    alt: z.string().max(300),
    caption: z.string().max(500).optional(),
  }),
])

const stanzaSchema = z.object({ lines: z.array(z.string().min(1).max(500)).min(1).max(200) })

export const bodySchema = z.discriminatedUnion('type', [
  z.object({
    version: z.literal(1),
    type: z.literal('story'),
    blocks: z.array(blockSchema).max(2000),
  }),
  z.object({
    version: z.literal(1),
    type: z.literal('poem'),
    stanzas: z.array(stanzaSchema).max(500),
  }),
])

/* Pages (cursor pagination, backend common/http paginated()). */
export const pageOf = <T extends z.ZodType>(item: T) =>
  z.object({
    items: z.array(item),
    nextCursor: z.string().nullable(),
    hasNextPage: z.boolean(),
  })

/* Responses. */
export const adminPostListItemSchema = z.object({
  id: z.uuid(),
  type: bodyKindSchema,
  postType: postTypeSchema,
  status: postStatusSchema,
  slug: z.string(),
  title: z.string(),
  version: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
})
export const adminPostListSchema = pageOf(adminPostListItemSchema)

export const adminPostSchema = z.object({
  id: z.uuid(),
  type: bodyKindSchema,
  postType: postTypeSchema,
  status: postStatusSchema,
  slug: z.string(),
  title: z.string(),
  summary: z.string().nullable(),
  body: bodySchema,
  coverMediaId: z.uuid().nullable(),
  authorId: z.uuid(),
  version: z.number().int(),
  updatedAt: z.string(),
})

/** What create, update and status changes need back: identity, status and the new version. */
export const savedPostSchema = z.object({
  id: z.uuid(),
  status: postStatusSchema,
  version: z.number().int(),
})

export const mediaItemSchema = z.object({
  id: z.uuid(),
  contentType: z.string(),
  size: z.number(),
  alt: z.string(),
})
export const mediaPageSchema = pageOf(mediaItemSchema)

export const authorOptionSchema = z.object({ id: z.uuid(), slug: z.string(), name: z.string() })
export const authorPageSchema = pageOf(authorOptionSchema)

/** The answer of the web's own upload route (src/app/api/admin/media/route.ts). */
export const uploadResponseSchema = z.union([
  z.object({ ok: z.literal(true), media: mediaItemSchema }),
  z.object({ ok: z.literal(false), code: z.string(), message: z.string().optional() }),
])

/* Inputs. */
const SLUG_PATTERN = /^[\p{L}\p{M}\p{N}]+(?:[-\u200c][\p{L}\p{M}\p{N}]+)*$/u

export const slugText = z
  .string({ error: vKey('required') })
  .trim()
  .normalize('NFC')
  .min(1, vKey('required'))
  .max(160, vKey('maxLength', { max: 160 }))
  .regex(SLUG_PATTERN, vKey('slugFormat'))

const summaryText = z
  .string()
  .trim()
  .max(500, vKey('maxLength', { max: 500 }))

/** The browser form. The body lives outside it (Quill or the poem textarea). */
export const postFormSchema = z.object({
  title: requiredText(200),
  slug: slugText,
  summary: summaryText,
  postType: postTypeSchema,
  authorId: z.string({ error: vKey('required') }).min(1, vKey('required')),
  coverMediaId: z.string(),
})

const writeShape = {
  title: requiredText(200),
  slug: slugText,
  summary: summaryText.nullable(),
  postType: postTypeSchema,
  authorId: z.uuid(vKey('required')),
  coverMediaId: z.uuid().nullable(),
  body: bodySchema,
}

export const createPostInputSchema = z.object(writeShape)
export const updatePostInputSchema = z.object({
  id: z.uuid(),
  version: z.number().int().min(1),
  ...writeShape,
})
export const transitionPostInputSchema = z.object({
  id: z.uuid(),
  action: z.enum(['publish', 'unpublish', 'archive']),
})
export const deletePostInputSchema = z.object({ id: z.uuid() })
export const listMediaInputSchema = z.object({ cursor: z.string().max(512).optional() })
