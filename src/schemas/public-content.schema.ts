import { z } from 'zod'

import { cursorPageSchema } from './api.schema'
import { bodySchema } from './editorial.schema'
import { postTypeSchema } from './post-type.schema'

export const termRefSchema = z.object({
  id: z.string(),
  kind: z.enum(['category', 'tag']),
  slug: z.string(),
  name: z.string(),
})
export type TermRef = z.infer<typeof termRefSchema>

/** One public content item (backend publicFields plus terms). */
export const rawItemSchema = z.object({
  id: z.string(),
  type: z.enum(['story', 'poem']),
  postType: postTypeSchema,
  slug: z.string(),
  title: z.string(),
  summary: z.string().nullable(),
  coverMediaId: z.string().nullable(),
  publishedAt: z.string().nullable(),
  authorName: z.string(),
  authorSlug: z.string(),
  terms: z.array(termRefSchema).default([]),
})

export const rawDetailSchema = rawItemSchema.extend({ body: bodySchema })
export const rawPageSchema = cursorPageSchema(rawItemSchema)
/** GET /public/popular is a plain array, not a page. */
export const rawPopularSchema = z.array(rawItemSchema)
export const rawCountsSchema = z.array(
  z.object({ postType: postTypeSchema, count: z.number().int().nonnegative() }),
)

export const rawAuthorSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  bio: z.string().nullable(),
  portraitMediaId: z.string().nullable(),
  teamTitle: z.string().nullable(),
})

export const rawSiteSchema = z.object({
  title: z.string(),
  description: z.string(),
  about: z.string(),
  socialLinks: z.array(z.object({ platform: z.string(), url: z.string() })),
})

export type RawItem = z.infer<typeof rawItemSchema>
export type RawDetail = z.infer<typeof rawDetailSchema>
export type RawAuthor = z.infer<typeof rawAuthorSchema>
export type RawSite = z.infer<typeof rawSiteSchema>
