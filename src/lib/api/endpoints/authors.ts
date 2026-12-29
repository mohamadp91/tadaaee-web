import 'server-only'

import { authorPageSchema } from '@/schemas/editorial.schema'

import { apiGet } from '../server-client'

/** The first 100 authors: enough for a literary magazine's select box. */
export const fetchAuthorOptions = () =>
  apiGet('/admin/authors', { schema: authorPageSchema, withSession: true, query: { limit: 100 } })
