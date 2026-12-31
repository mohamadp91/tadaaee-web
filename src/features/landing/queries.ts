import 'server-only'

import { siteConfig } from '@/config/site'
import { getNewestPosts, getPopularPosts } from '@/lib/api/endpoints/posts'
import { logger } from '@/lib/logger/server-logger'
import type { PostListItem } from '@/schemas/post.schema'

export interface LandingData {
  readonly newest: readonly PostListItem[]
  readonly popular: readonly PostListItem[]
}

export async function loadLanding(): Promise<LandingData> {
  const [newest, popular] = await Promise.allSettled([
    getNewestPosts(siteConfig.landing.newestLimit),
    getPopularPosts(siteConfig.landing.popularLimit),
  ])
  for (const [name, result] of [
    ['newest', newest],
    ['popular', popular],
  ] as const) {
    if (result.status === 'rejected')
      logger.warn(`Landing: ${name} unavailable`, { err: result.reason })
  }
  return {
    newest: newest.status === 'fulfilled' ? newest.value : [],
    popular: popular.status === 'fulfilled' ? popular.value : [],
  }
}
