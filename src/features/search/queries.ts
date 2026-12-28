import 'server-only'

import type { PostType } from '@/config/post-types'
import { searchPosts } from '@/lib/api/endpoints/posts'
import { hasFieldError } from '@/lib/errors/api-error'

export type SearchPage = Awaited<ReturnType<typeof searchPosts>>

export async function loadSearch(params: {
  q: string
  type?: PostType | undefined
  cursor?: string | undefined
}): Promise<SearchPage | 'bad-cursor'> {
  try {
    return await searchPosts(params)
  } catch (error) {
    if (hasFieldError(error, 'cursor')) return 'bad-cursor'
    throw error
  }
}
