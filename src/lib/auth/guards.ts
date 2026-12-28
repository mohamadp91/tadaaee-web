import { routes } from '@/config/routes'

/**
 * The sign-in return path. Only same-site paths under /admin are accepted: no scheme, no
 * "//", no backslash, never the login page itself. Anything else goes to the posts list.
 */
export function safeNextPath(value: string | undefined): string {
  const fallback = routes.admin.posts()
  if (value === undefined || value.length > 512) return fallback
  if (!/^\/admin(?:[/?#]|$)/.test(value) || value.includes('\\')) return fallback

  try {
    const url = new URL(value, 'http://site.invalid')
    if (url.origin !== 'http://site.invalid') return fallback
    if (!url.pathname.startsWith('/admin/')) return fallback
    const decodedPath = decodeURIComponent(url.pathname)
    if (
      decodedPath.includes('\\') ||
      decodedPath.includes('//') ||
      decodedPath.split('/').some((segment) => segment === '.' || segment === '..')
    ) {
      return fallback
    }
    if (url.pathname.startsWith(routes.admin.login())) return fallback
    return `${url.pathname}${url.search}`
  } catch {
    return fallback
  }
}
