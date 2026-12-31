import { POST_TYPES, type PostType } from '@/config/post-types'

/** Every cache tag in one place (contract section 12.1). Backend webhooks name the same tags. */
export const cacheTags = {
  posts: 'posts',
  ratings: 'ratings',
  settings: 'settings',
  post: (type: PostType, slug: string) => `post:${type}:${slug}`,
  reviews: (postId: string) => `reviews:${postId}`,
  community: (slug: string) => `community:${encodeURIComponent(slug)}`,
} as const

const TAG_SHAPES: readonly RegExp[] = [
  /^(posts|ratings|settings)$/,
  new RegExp(`^post:(${POST_TYPES.join('|')}):[^\\s:]{1,200}$`),
  /^reviews:[A-Za-z0-9_-]{1,64}$/,
  /^community:[A-Za-z0-9%_.~-]{1,600}$/,
]

/** True only for tags this app creates. The webhook refuses anything else. */
export function isCacheTag(value: string): boolean {
  return TAG_SHAPES.some((shape) => shape.test(value))
}
