import 'server-only'

import { notFound } from 'next/navigation'

import { fetchAdminPost, fetchAdminPosts } from '@/lib/api/endpoints/content'
import { fetchAuthorOptions } from '@/lib/api/endpoints/authors'
import { ApiError } from '@/lib/errors/api-error'
import { isUuid } from '@/lib/security/uuid'
import { postStatusSchema, postTypeSchema } from '@/schemas/editorial.schema'
import type { AdminPost, AuthorOption } from '@/types/editorial'

type SearchParams = Readonly<Record<string, string | string[] | undefined>>

const first = (value: string | string[] | undefined) =>
  typeof value === 'string' ? value : undefined

/** Filters live in the URL; a value that is not valid is ignored, never an error. */
export function parseListFilters(searchParams: SearchParams) {
  const cursor = first(searchParams.cursor)
  return {
    status: postStatusSchema.safeParse(first(searchParams.status)).data,
    postType: postTypeSchema.safeParse(first(searchParams.postType)).data,
    cursor: cursor !== undefined && cursor.length <= 512 ? cursor : undefined,
  }
}

export type ListFilters = ReturnType<typeof parseListFilters>

export const listAdminPosts = (filters: ListFilters) => fetchAdminPosts(filters)

export async function listAuthors(): Promise<readonly AuthorOption[]> {
  return (await fetchAuthorOptions()).items
}

/** A missing post, or one the writer does not own, is a real 404 (the backend answers 404 for both). */
export async function loadPost(id: string): Promise<AdminPost> {
  if (!isUuid(id)) notFound()
  try {
    return await fetchAdminPost(id)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }
}
