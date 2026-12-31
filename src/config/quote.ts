import type { PostType } from './post-types'

export interface WeeklyQuote {
  readonly text: string
  readonly postTitle: string
  readonly postType: PostType
  readonly slug: string
}

/**
 * The design shows a pull quote band. The backend has no field for it, so set it here, or use
 * `null` to hide the band. Example from the design:
 * { text: 'چراغی که کسی را صدا نمی‌زند، گاهی بیشتر از هر صدایی منتظر است.',
 *   postTitle: 'پنجرهٔ سوم', postType: 'ravi', slug: 'the-third-window' }
 */
export const WEEKLY_QUOTE: WeeklyQuote | null = null
