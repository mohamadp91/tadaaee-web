import 'server-only'

import { cache } from 'react'

import type { PostType } from '@/config/post-types'
import { siteConfig } from '@/config/site'
import { getPublicAuthor } from '@/lib/api/endpoints/public-authors'
import {
  getNewestPosts,
  getPopularPosts,
  getPost,
  listPosts,
  type ListPostsParams,
} from '@/lib/api/endpoints/posts'
import { ApiError, hasFieldError } from '@/lib/errors/api-error'
import { logger } from '@/lib/logger/server-logger'
import type { PostDetail, PostListItem } from '@/schemas/post.schema'

export const loadPost = cache(async (type: PostType, slug: string): Promise<PostDetail | null> => {
  try {
    return await getPost(type, slug)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
})

export async function loadRelatedPosts(type: PostType, excludeId: string): Promise<PostListItem[]> {
  try {
    const page = await listPosts({ type, limit: siteConfig.relatedLimit + 1 })
    return page.items.filter((item) => item.id !== excludeId).slice(0, siteConfig.relatedLimit)
  } catch (error) {
    logger.warn('Related posts unavailable', { type, err: error })
    return []
  }
}

export type PostPage = Awaited<ReturnType<typeof listPosts>>

export async function loadPostPage(params: ListPostsParams): Promise<PostPage | 'bad-cursor'> {
  try {
    return await listPosts(params)
  } catch (error) {
    if (hasFieldError(error, 'cursor')) return 'bad-cursor'
    throw error
  }
}

/** Up to 20, best first; empty when nothing is rated yet. A failure is an empty list. */
export async function loadPopularPage(type: PostType | undefined, limit: number) {
  try {
    return await getPopularPosts(limit, type)
  } catch (error) {
    logger.warn('Popular posts unavailable', { type, err: error })
    return []
  }
}

export const loadAuthor = cache(async (slug: string) => {
  try {
    return await getPublicAuthor(slug)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
})

export async function loadNewestPosts(limit: number): Promise<PostListItem[]> {
  return getNewestPosts(limit)
}

export interface SitemapEntry {
  readonly type: PostType
  readonly slug: string
  readonly lastModified: string
}

export async function loadSitemapEntries(): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = []
  let cursor: string | undefined
  try {
    for (let page = 0; page < siteConfig.sitemapMaxPages; page++) {
      const result = await listPosts({ limit: siteConfig.maxPageSize, cursor })
      for (const item of result.items) {
        entries.push({
          type: item.type,
          slug: item.slug,
          lastModified: item.updatedAt ?? item.publishedAt,
        })
      }
      if (!result.hasNextPage || result.nextCursor === null) break
      cursor = result.nextCursor
    }
  } catch (error) {
    logger.warn('Sitemap: post list incomplete', { collected: entries.length, err: error })
  }
  return entries
}
