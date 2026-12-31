import 'server-only'

import { z } from 'zod'

import { termListSchema, termSchema } from '@/schemas/directory.schema'
import type { TermKind } from '@/types/directory'

import { apiDelete, apiGet, apiPatch, apiPost } from '../server-client'

const base = (kind: TermKind) => (kind === 'category' ? '/admin/categories' : '/admin/tags')
const termPath = (kind: TermKind, id: string) => `${base(kind)}/${encodeURIComponent(id)}`

export const fetchTerms = (kind: TermKind) =>
  apiGet(base(kind), { schema: termListSchema, withSession: true })

export const createTermRequest = (kind: TermKind, body: { name: string; slug: string }) =>
  apiPost(base(kind), { schema: termSchema, withSession: true, body })

export const updateTermRequest = (
  kind: TermKind,
  id: string,
  body: { name: string; slug: string },
) => apiPatch(termPath(kind, id), { schema: termSchema, withSession: true, body })

export const deleteTermRequest = (kind: TermKind, id: string) =>
  apiDelete(termPath(kind, id), { schema: z.undefined(), withSession: true })
