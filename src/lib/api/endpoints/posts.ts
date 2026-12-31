import 'server-only'

import type { PostType } from '@/config/post-types'
import { siteConfig } from '@/config/site'
import { toPostDetail, toPostListItem } from '@/lib/public/adapt'
import {
  rawCountsSchema,
  rawDetailSchema,
  rawPageSchema,
  rawPopularSchema,
} from '@/schemas/public-content.schema'
import type { PostCounts } from '@/types/shell'

import { cacheTags } from '../cache-tags'
import { apiGet, type CachePolicy } from '../server-client'

import { fetchPublicRating } from './community'

const FALLBACK_REVALIDATE_SECONDS = 3600
const cached = (...tags: string[]): CachePolicy => ({
  tags,
  revalidate: FALLBACK_REVALIDATE_SECONDS,
})

export interface ListPostsParams {
  readonly type?: PostType | undefined
  readonly cursor?: string | undefined
  readonly limit?: number
  readonly authorSlug?: string | undefined
  readonly category?: string | undefined
  readonly tag?: string | undefined
}

/** Newest first. An author's posts come from the author route; everything else filters one list. */
export async function listPosts(params: ListPostsParams) {
  const limit = params.limit ?? siteConfig.defaultPageSize
  const page =
    params.authorSlug === undefined
      ? await apiGet('/public/content', {
          schema: rawPageSchema,
          query: {
            postType: params.type,
            category: params.category,
            tag: params.tag,
            cursor: params.cursor,
            limit,
          },
          cache: cached(cacheTags.posts),
        })
      : await apiGet(`/public/authors/${encodeURIComponent(params.authorSlug)}/content`, {
          schema: rawPageSchema,
          query: { cursor: params.cursor, limit },
          cache: cached(cacheTags.posts),
        })
  return { ...page, items: page.items.map((item) => toPostListItem(item)) }
}

export async function getNewestPosts(limit: number) {
  return (await listPosts({ limit })).items
}

async function ratingOf(slug: string) {
  try {
    const { average, count } = await fetchPublicRating(slug)
    return { average, count }
  } catch {
    return undefined
  }
}

/** Best first (up to 20). Unrated content is excluded by the backend, so this can be empty. */
export async function getPopularPosts(limit: number, type?: PostType) {
  const raw = await apiGet('/public/popular', {
    schema: rawPopularSchema,
    query: { limit, postType: type },
    cache: cached(cacheTags.posts, cacheTags.ratings),
  })
  // The list carries no scores; the cached per-post rating fills them in.
  const ratings = await Promise.all(raw.map((item) => ratingOf(item.slug)))
  return raw.map((item, index) => toPostListItem(item, ratings[index]))
}

export async function getPostCounts(): Promise<PostCounts> {
  const rows = await apiGet('/public/post-types', {
    schema: rawCountsSchema,
    cache: cached(cacheTags.posts),
  })
  const counts: PostCounts = {}
  for (const row of rows) counts[row.postType] = row.count
  return counts
}

/**
 * The backend finds a post by slug alone. The URL's type only picks the cache tag; the page
 * compares it with the post's real type and redirects when they differ.
 */
export async function getPost(type: PostType, slug: string) {
  const [raw, rating] = await Promise.all([
    apiGet(`/public/content/${encodeURIComponent(slug)}`, {
      schema: rawDetailSchema,
      cache: cached(cacheTags.posts, cacheTags.post(type, slug)),
    }),
    ratingOf(slug),
  ])
  return toPostDetail(raw, rating)
}

export async function searchPosts(params: { q: string; cursor?: string | undefined }) {
  const page = await apiGet('/public/search', {
    schema: rawPageSchema,
    query: { q: params.q, cursor: params.cursor, limit: siteConfig.defaultPageSize },
    cache: 'no-store',
  })
  return { ...page, items: page.items.map((item) => toPostListItem(item)) }
}
