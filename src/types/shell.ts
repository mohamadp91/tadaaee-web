import type { PostType } from '@/config/post-types'
import type { SiteSettings } from '@/types/site'

export type PostCounts = Partial<Record<PostType, number>>

export interface ShellData {
  readonly counts: PostCounts
  readonly settings: SiteSettings | null
}
