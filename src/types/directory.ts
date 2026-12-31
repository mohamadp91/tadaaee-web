import type { z } from 'zod'

import type {
  authorSchema,
  createAuthorInputSchema,
  termKindSchema,
  termSchema,
} from '@/schemas/directory.schema'

export type Author = z.infer<typeof authorSchema>
export type AuthorWrite = z.infer<typeof createAuthorInputSchema>
export type Term = z.infer<typeof termSchema>
export type TermKind = z.infer<typeof termKindSchema>
