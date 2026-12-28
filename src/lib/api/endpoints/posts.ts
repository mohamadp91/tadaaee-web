import 'server-only'

import { z } from 'zod'

import type { PostType } from '@/config/post-types'
import { siteConfig } from '@/config/site'
import {
  postCountsSchema,
  postDetailSchema,
  postListItemSchema,
  quoteSchema,
  searchResultSchema,
} from '@/schemas/post.schema'
import { cursorPageSchema } from '@/schemas/api.schema'

import { cacheTags } from '../cache-tags'
import { apiGet, type CachePolicy } from '../server-client'

const FALLBACK_REVALIDATE_SECONDS = 3600
const cached = (...tags: string[]): CachePolicy => ({
  tags,
  revalidate: FALLBACK_REVALIDATE_SECONDS,
})

const postListSchema = cursorPageSchema(postListItemSchema)

export interface ListPostsParams {
  readonly type?: PostType | undefined
  readonly sort?: 'newest' | 'popular'
  readonly cursor?: string | undefined
  readonly limit?: number
  readonly authorSlug?: string
}

export function listPosts(params: ListPostsParams & { q?: string | undefined }) {
  const hasSearch = params.q !== undefined && params.q !== ''
  return apiGet('/posts', {
    schema: postListSchema,
    query: {
      type: params.type,
      q: hasSearch ? params.q : undefined,
      sort: params.sort ?? 'newest',
      cursor: params.cursor,
      limit: params.limit ?? siteConfig.defaultPageSize,
      authorSlug: params.authorSlug,
    },
    cache: hasSearch ? 'no-store' : cached(cacheTags.posts),
  })
}

const postArraySchema = z.object({ items: z.array(postListItemSchema) })

export async function getNewestPosts(limit: number) {
  const data = await apiGet('/posts/newest', {
    schema: postArraySchema,
    query: { limit },
    cache: cached(cacheTags.posts),
  })
  return data.items
}

export async function getPopularPosts(limit: number) {
  const data = await apiGet('/posts/popular', {
    schema: postArraySchema,
    query: { limit },
    cache: cached(cacheTags.posts, cacheTags.ratings),
  })
  return data.items
}

export async function getPostCounts() {
  const data = await apiGet('/posts/counts', {
    schema: postCountsSchema,
    cache: cached(cacheTags.posts),
  })
  return data.counts
}

export function getPost(type: PostType, slug: string) {
  return apiGet(`/posts/${type}/${encodeURIComponent(slug)}`, {
    schema: postDetailSchema,
    cache: cached(cacheTags.post(type, slug)),
  })
}

export function searchPosts(params: {
  q: string
  type?: PostType | undefined
  cursor?: string | undefined
}) {
  return apiGet('/search', {
    schema: searchResultSchema,
    query: {
      q: params.q,
      type: params.type,
      cursor: params.cursor,
      limit: siteConfig.defaultPageSize,
    },
    cache: 'no-store',
  })
}

export function getWeeklyQuote() {
  return apiGet('/quote/weekly', { schema: quoteSchema, cache: cached(cacheTags.posts) })
}
