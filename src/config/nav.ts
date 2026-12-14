import type { PostType } from './post-types'

/**
 * Types shown inline in the top bar on large screens. Every other type is reached through the
 * sections dropdown. This is configuration, not code: reorder or change it here.
 */
export const NAV_PINNED_TYPES: readonly PostType[] = ['ravi', 'daricheh', 'panjareh', 'shabahang']

export function isPinnedType(type: PostType): boolean {
  return NAV_PINNED_TYPES.includes(type)
}
