import type { z } from 'zod'

import type {
  adminCommentSchema,
  adminRatingSchema,
  publicCommentSchema,
  ratingSummarySchema,
} from '@/schemas/community.schema'

export type RatingSummary = z.infer<typeof ratingSummarySchema>
export type PublicComment = z.infer<typeof publicCommentSchema>
export type AdminComment = z.infer<typeof adminCommentSchema>
export type AdminRating = z.infer<typeof adminRatingSchema>
