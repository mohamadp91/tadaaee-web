import 'server-only'

import { siteConfig } from '@/config/site'
import { getNewestPosts, getPopularPosts, getWeeklyQuote } from '@/lib/api/endpoints/posts'
import { logger } from '@/lib/logger/server-logger'
import type { PostListItem, WeeklyQuote } from '@/schemas/post.schema'

export interface LandingData {
  readonly newest: readonly PostListItem[]
  readonly popular: readonly PostListItem[]
  readonly quote: WeeklyQuote
}

export async function loadLanding(): Promise<LandingData> {
  const [newest, popular, quote] = await Promise.allSettled([
    getNewestPosts(siteConfig.landing.newestLimit),
    getPopularPosts(siteConfig.landing.popularLimit),
    getWeeklyQuote(),
  ])
  for (const [name, result] of [
    ['newest', newest],
    ['popular', popular],
    ['quote', quote],
  ] as const) {
    if (result.status === 'rejected')
      logger.warn(`Landing: ${name} unavailable`, { err: result.reason })
  }
  return {
    newest: newest.status === 'fulfilled' ? newest.value : [],
    popular: popular.status === 'fulfilled' ? popular.value : [],
    quote: quote.status === 'fulfilled' ? quote.value : null,
  }
}
