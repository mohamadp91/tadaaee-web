/**
 * The post types ("main pages"). The key is also the URL slug. Names and descriptions live
 * in messages/fa/postTypes.json under the same key.
 */
export const POST_TYPES = [
  'shabzi',
  'ravi',
  'daricheh',
  'hezartu',
  'panjareh',
  'qafaseh',
  'shabahang',
  'karaneh',
  'others',
] as const

export type PostType = (typeof POST_TYPES)[number]

export type PostLayout = 'article' | 'poem'

interface PostTypeConfig {
  readonly layout: PostLayout
}

export const POST_TYPE_CONFIG: Readonly<Record<PostType, PostTypeConfig>> = {
  shabzi: { layout: 'article' },
  ravi: { layout: 'article' },
  daricheh: { layout: 'article' },
  hezartu: { layout: 'article' },
  panjareh: { layout: 'article' },
  qafaseh: { layout: 'article' },
  shabahang: { layout: 'poem' },
  karaneh: { layout: 'article' },
  others: { layout: 'article' },
}

export function isPostType(value: string): value is PostType {
  return (POST_TYPES as readonly string[]).includes(value)
}
