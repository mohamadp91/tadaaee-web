import 'server-only'

import { rawAuthorSchema } from '@/schemas/public-content.schema'

import { cacheTags } from '../cache-tags'
import { apiGet } from '../server-client'

export const getPublicAuthor = (slug: string) =>
  apiGet(`/public/authors/${encodeURIComponent(slug)}`, {
    schema: rawAuthorSchema,
    cache: { tags: [cacheTags.posts], revalidate: 3600 },
  })
