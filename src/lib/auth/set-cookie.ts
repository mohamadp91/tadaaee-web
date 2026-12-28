import { REFRESH_COOKIE_PATH, SESSION_COOKIE_PATTERN, type SessionCookieBase } from '@/config/auth'

export interface ParsedSetCookie {
  readonly name: string
  readonly value: string
  readonly maxAge: number | undefined
  readonly deleted: boolean
}

export function sessionCookieBase(name: string): SessionCookieBase | undefined {
  return SESSION_COOKIE_PATTERN.exec(name)?.[1] as SessionCookieBase | undefined
}

/** Reads the parts of a backend Set-Cookie header that the relay needs. */
export function parseSetCookie(header: string): ParsedSetCookie | undefined {
  const [pair, ...attributes] = header.split(';')
  const separator = pair?.indexOf('=') ?? -1
  if (pair === undefined || separator < 1) return undefined

  let maxAge: number | undefined
  let expired = false
  for (const attribute of attributes) {
    const [rawKey, ...rest] = attribute.split('=')
    const key = rawKey?.trim().toLowerCase()
    const value = rest.join('=').trim()
    if (key === 'max-age' && Number.isFinite(Number(value))) maxAge = Number(value)
    if (key === 'expires') {
      const time = Date.parse(value)
      if (!Number.isNaN(time) && time <= Date.now()) expired = true
    }
  }

  const cookieValue = pair.slice(separator + 1).trim()
  return {
    name: pair.slice(0, separator).trim(),
    value: cookieValue,
    maxAge,
    deleted: cookieValue === '' || (maxAge !== undefined && maxAge <= 0) || expired,
  }
}

function pathFor(name: string): string {
  return sessionCookieBase(name) === 'refresh' ? REFRESH_COOKIE_PATH : '/'
}

/** Attributes the front end controls (the backend's are ignored): HttpOnly, Lax, own path. */
export function sessionCookieOptions(cookie: ParsedSetCookie, siteIsHttps: boolean) {
  return {
    httpOnly: true,
    secure: siteIsHttps || cookie.name.startsWith('__'),
    sameSite: 'lax',
    path: pathFor(cookie.name),
    ...(cookie.maxAge === undefined ? {} : { maxAge: cookie.maxAge }),
  } as const
}

/**
 * Deleting a cookie is a Set-Cookie too, so a `__Host-` cookie must still carry Secure and
 * Path=/ or the browser ignores the deletion.
 */
export function expiredCookieOptions(name: string, siteIsHttps: boolean) {
  return {
    httpOnly: true,
    secure: siteIsHttps || name.startsWith('__'),
    sameSite: 'lax',
    path: pathFor(name),
    maxAge: 0,
  } as const
}
