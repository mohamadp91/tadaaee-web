import type { PostType } from '@/config/post-types'
import type { SiteSettings } from '@/schemas/settings.schema'

export type PostCounts = Partial<Record<PostType, number>>

export interface ShellData {
  readonly counts: PostCounts
  readonly settings: SiteSettings | null
}
