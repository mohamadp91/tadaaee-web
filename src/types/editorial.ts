import type { z } from 'zod'

import type {
  adminPostListItemSchema,
  adminPostSchema,
  authorOptionSchema,
  bodySchema,
  createPostInputSchema,
  mediaItemSchema,
  postStatusSchema,
  savedPostSchema,
  updatePostInputSchema,
} from '@/schemas/editorial.schema'

export type Body = z.infer<typeof bodySchema>
export type PostStatus = z.infer<typeof postStatusSchema>
export type AdminPost = z.infer<typeof adminPostSchema>
export type AdminPostListItem = z.infer<typeof adminPostListItemSchema>
export type SavedPost = z.infer<typeof savedPostSchema>
export type MediaItem = z.infer<typeof mediaItemSchema>
export type AuthorOption = z.infer<typeof authorOptionSchema>
export type CreatePostInput = z.infer<typeof createPostInputSchema>
export type UpdatePostInput = z.infer<typeof updatePostInputSchema>
