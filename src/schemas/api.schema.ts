import { z } from 'zod'

/**
 * The backend's response envelope (Tadaaee repo, src/common/http). Every JSON response carries
 * status, message, code, timestamp and path; successes add `data`, validation errors add `details`.
 * Messages are already localized by the backend from Accept-Language; `code` is stable.
 */
const envelopeBase = {
  status: z.number().int(),
  message: z.string(),
  code: z.string(),
  timestamp: z.string(),
  path: z.string(),
}

export const apiFieldDetailSchema = z.object({
  field: z.string(),
  code: z.string(),
  message: z.string(),
})
export type ApiFieldDetail = z.infer<typeof apiFieldDetailSchema>

export const apiErrorBodySchema = z.object({
  ...envelopeBase,
  details: z.array(apiFieldDetailSchema).optional(),
})

export function apiSuccessSchema<T extends z.ZodType>(data: T) {
  return z.object({ ...envelopeBase, data })
}

/** Cursor-paginated collections: `items`, `nextCursor`, `hasNextPage`. */
export function cursorPageSchema<T extends z.ZodType>(item: T) {
  return z.object({
    items: z.array(item),
    nextCursor: z.string().nullable(),
    hasNextPage: z.boolean(),
  })
}
