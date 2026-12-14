import { z } from 'zod'

import { isCacheTag } from '@/lib/api/cache-tags'

/** Body of POST /api/revalidate: the cache tags the backend says changed. */
export const revalidateBodySchema = z
  .object({
    tags: z.array(z.string().refine(isCacheTag, 'unknown cache tag')).min(1).max(50),
  })
  .strict()
