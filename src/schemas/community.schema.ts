import { z } from 'zod'

import { COMMENT_BODY_MAX, COMMENT_NAME_MAX } from '@/config/community'

import { pageOf } from './editorial.schema'
import { requiredText } from './primitives'

export const commentStatusSchema = z.enum(['pending', 'approved', 'rejected'])
export const ratingSummarySchema = z.object({
  average: z.number(),
  count: z.number().int(),
  mine: z.number().int().nullable(),
})
export const publicCommentSchema = z.object({
  id: z.uuid(),
  authorName: z.string(),
  body: z.string(),
  createdAt: z.string(),
})
export const publicCommentPageSchema = pageOf(publicCommentSchema)
export const commentCreatedSchema = z.object({ id: z.uuid(), status: commentStatusSchema })
export const adminCommentSchema = z.object({
  id: z.uuid(),
  contentId: z.uuid(),
  authorName: z.string(),
  body: z.string(),
  status: commentStatusSchema,
  createdAt: z.string(),
})
export const adminCommentPageSchema = pageOf(adminCommentSchema)
export const adminRatingSchema = z.object({
  id: z.uuid(),
  contentId: z.uuid(),
  score: z.number().int(),
  createdAt: z.string(),
})
export const adminRatingPageSchema = pageOf(adminRatingSchema)
export const commentStatusResultSchema = z.object({ id: z.uuid(), status: commentStatusSchema })
const slugParam = z.string().min(1).max(200)
export const commentFormSchema = z.object({
  authorName: requiredText(COMMENT_NAME_MAX),
  body: requiredText(COMMENT_BODY_MAX),
})
export const commentInputSchema = commentFormSchema.extend({ slug: slugParam })
export const ratingInputSchema = z.object({
  slug: slugParam,
  score: z.number().int().min(1).max(5),
})
export const slugInputSchema = z.object({ slug: slugParam })
export const moreCommentsInputSchema = z.object({
  slug: slugParam,
  cursor: z.string().min(1).max(512),
})
export const setCommentStatusInputSchema = z.object({ id: z.uuid(), status: commentStatusSchema })
export const idInputSchema = z.object({ id: z.uuid() })
