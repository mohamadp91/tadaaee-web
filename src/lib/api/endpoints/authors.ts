import 'server-only'

import { authorPageSchema } from '@/schemas/editorial.schema'
import { authorAdminPageSchema, authorSchema } from '@/schemas/directory.schema'
import type { AuthorWrite } from '@/types/directory'

import { apiGet, apiPatch, apiPost } from '../server-client'

const authorPath = (id: string) => `/admin/authors/${encodeURIComponent(id)}`

export const fetchAuthorOptions = () =>
  apiGet('/admin/authors', {
    schema: authorPageSchema,
    withSession: true,
    query: { limit: 100 },
  })

export const fetchAuthorsPage = (cursor: string | undefined) =>
  apiGet('/admin/authors', {
    schema: authorAdminPageSchema,
    withSession: true,
    query: { cursor },
  })

export const createAuthorRequest = (body: AuthorWrite) =>
  apiPost('/admin/authors', { schema: authorSchema, withSession: true, body })

export const updateAuthorRequest = (id: string, body: AuthorWrite) =>
  apiPatch(authorPath(id), { schema: authorSchema, withSession: true, body })
