import type { PostType } from './post-types'

function withQuery(path: string, params: Record<string, string | undefined>): string {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') query.set(key, value)
  }
  const text = query.toString()
  return text === '' ? path : `${path}?${text}`
}

/** One place for every URL the app links to. Slugs are encoded here, nowhere else. */
export const routes = {
  home: () => '/',
  type: (type: PostType) => `/${type}`,
  post: (type: PostType, slug: string) => `/${type}/${encodeURIComponent(slug)}`,
  search: (params: { q?: string; type?: PostType; category?: string; tag?: string } = {}) =>
    withQuery('/search', params),
  about: () => '/about',
  author: (slug: string) => `/authors/${encodeURIComponent(slug)}`,
  roshna: () => '/roshna',
  admin: {
    login: () => '/admin/login',
    posts: () => '/admin/posts',
    newPost: () => '/admin/posts/new',
    editPost: (id: string) => `/admin/posts/${encodeURIComponent(id)}/edit`,
    reviews: () => '/admin/reviews',
    authors: () => '/admin/authors',
    taxonomy: () => '/admin/taxonomy',
    users: () => '/admin/users',
    settings: () => '/admin/settings',
    profile: () => '/admin/profile',
  },
} as const
