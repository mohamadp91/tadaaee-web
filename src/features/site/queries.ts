import 'server-only'

import { cache } from 'react'

import { getPostCounts } from '@/lib/api/endpoints/posts'
import { getPublicSettings } from '@/lib/api/endpoints/settings'
import { logger } from '@/lib/logger/server-logger'
import type { ShellData } from '@/types/shell'

export const getShellData = cache(async (): Promise<ShellData> => {
  const [counts, settings] = await Promise.allSettled([getPostCounts(), getPublicSettings()])
  if (counts.status === 'rejected')
    logger.warn('Shell: post counts unavailable', { err: counts.reason })
  if (settings.status === 'rejected')
    logger.warn('Shell: settings unavailable', { err: settings.reason })
  return {
    counts: counts.status === 'fulfilled' ? counts.value : {},
    settings: settings.status === 'fulfilled' ? settings.value : null,
  }
})
