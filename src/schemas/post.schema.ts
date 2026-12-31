import { z } from 'zod'

import { mediaKindSchema, mediaSchema } from './media.schema'
import { postTypeSchema } from './post-type.schema'
import { termRefSchema } from './public-content.schema'

export const postAuthorSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
})

export const publicReviewSchema = z.object({
  id: z.string(),
  name: z.string().nullish(),
  rating: z.number().int().min(1).max(5),
  text: z.string(),
  createdAt: z.string(),
})
export type PublicReview = z.infer<typeof publicReviewSchema>

export const postListItemSchema = z.object({
  id: z.string(),
  type: postTypeSchema,
  slug: z.string(),
  title: z.string(),
  subtitle: z.string().nullish(),
  excerpt: z.string().nullish(),
  author: postAuthorSchema,
  contentAuthor: z.string().nullish(),
  cover: mediaSchema.nullish(),
  mediaKinds: z.array(mediaKindSchema).default([]),
  publishedAt: z.string(),
  updatedAt: z.string().nullish(),
  ratingAverage: z.number().min(0).max(5),
  ratingCount: z.number().int().nonnegative(),
  readingMinutes: z.number().int().nonnegative().nullish(),
  terms: z.array(termRefSchema).optional(),
})
export type PostListItem = z.infer<typeof postListItemSchema>

export const postDetailSchema = postListItemSchema.extend({
  contentHtml: z.string(),
  media: z.array(mediaSchema).default([]),
  createdAt: z.string(),
  updatedAt: z.string(),
  seoTitle: z.string().nullish(),
  seoDescription: z.string().nullish(),
  seoKeywords: z.array(z.string()).default([]),
  reviews: z.array(publicReviewSchema).default([]),
})
export type PostDetail = z.infer<typeof postDetailSchema>

export const postCountsSchema = z.object({
  counts: z.partialRecord(postTypeSchema, z.number().int().nonnegative()),
})

export const searchItemSchema = postListItemSchema.extend({ snippet: z.string().nullish() })
export type SearchItem = z.infer<typeof searchItemSchema>

export const searchResultSchema = z.object({
  items: z.array(searchItemSchema),
  nextCursor: z.string().nullable(),
  hasNextPage: z.boolean(),
  total: z.number().int().nonnegative(),
  counts: z.partialRecord(postTypeSchema, z.number().int().nonnegative()),
})
export type SearchResult = z.infer<typeof searchResultSchema>

export const quoteSchema = z
  .object({
    text: z.string(),
    post: z.object({ type: postTypeSchema, slug: z.string(), title: z.string() }),
  })
  .nullable()
export type WeeklyQuote = z.infer<typeof quoteSchema>
