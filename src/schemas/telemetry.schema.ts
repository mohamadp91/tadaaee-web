import { z } from 'zod'

/** What the browser may report about its own errors (contract section 16.4). Strict: no extras. */
export const clientErrorSchema = z
  .object({
    kind: z.enum(['error', 'unhandledrejection', 'boundary']),
    message: z.string().min(1).max(500),
    stack: z.string().max(4000).optional(),
    digest: z.string().max(64).optional(),
    /** location.pathname only: no query string, fragment or user data. */
    path: z.string().max(300).startsWith('/'),
  })
  .strict()

export type ClientErrorReport = z.infer<typeof clientErrorSchema>
