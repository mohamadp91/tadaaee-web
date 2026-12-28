import { z } from 'zod'

import { safeUrl } from './primitives'

export const MEDIA_KINDS = ['image', 'video', 'audio', 'pdf'] as const
export const mediaKindSchema = z.enum(MEDIA_KINDS)
export type MediaKind = z.infer<typeof mediaKindSchema>

export const mediaSchema = z.object({
  id: z.string(),
  kind: mediaKindSchema,
  url: safeUrl,
  mimeType: z.string(),
  sizeBytes: z.number().int().nonnegative(),
  title: z.string().nullish(),
  alt: z.string().nullish(),
  caption: z.string().nullish(),
  credit: z.string().nullish(),
  width: z.number().int().positive().nullish(),
  height: z.number().int().positive().nullish(),
  durationSec: z.number().nonnegative().nullish(),
  pages: z.number().int().positive().nullish(),
  poster: safeUrl.nullish(),
  transcript: z.string().nullish(),
  downloadUrl: safeUrl.nullish(),
})
export type Media = z.infer<typeof mediaSchema>
