import { NextResponse, type NextRequest } from 'next/server'

import { NEXT_PARAM, REFRESH_TIMEOUT_MS } from '@/config/auth'
import { getProxyEnv } from '@/config/proxy-env'
import { routes } from '@/config/routes'
import { refreshSession } from '@/lib/auth/refresh'
import {
  expiredCookieOptions,
  parseSetCookie,
  sessionCookieBase,
  sessionCookieOptions,
  type ParsedSetCookie,
} from '@/lib/auth/set-cookie'

/**
 * Optimistic session check and refresher for /admin. It is NOT the authorization layer: the panel
 * layout and every action ask the backend again. Next 16 calls this file proxy.ts; the exports
 * below are the names Next requires.
 */
export const config = { matcher: ['/admin/:path*', '/api/admin/:path*'] }

const noStore = (response: NextResponse): NextResponse => {
  response.headers.set('Cache-Control', 'no-store')
  return response
}

function deny(request: NextRequest, https: boolean): NextResponse {
  if (!request.nextUrl.pathname.startsWith('/api/')) return toLogin(request, https)
  const response = new NextResponse(null, { status: 401 })
  expireSession(response, request, https)
  return noStore(response)
}

function expireSession(response: NextResponse, request: NextRequest, https: boolean): void {
  for (const { name } of request.cookies.getAll()) {
    if (sessionCookieBase(name) !== undefined) {
      response.cookies.set(name, '', expiredCookieOptions(name, https))
    }
  }
}

function toLogin(request: NextRequest, https: boolean): NextResponse {
  const url = request.nextUrl.clone()
  const target = `${request.nextUrl.pathname}${request.nextUrl.search}`
  url.pathname = routes.admin.login()
  url.search = ''
  if (target !== routes.admin.login()) url.searchParams.set(NEXT_PARAM, target)

  const response = NextResponse.redirect(url)
  expireSession(response, request, https)
  return noStore(response)
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const env = getProxyEnv()
  const https = env.SITE_URL.startsWith('https://')
  const isLogin = request.nextUrl.pathname === routes.admin.login()

  const present = request.cookies.getAll()
  const access = present.find(({ name }) => sessionCookieBase(name) === 'access')
  const refresh = present.find(({ name }) => sessionCookieBase(name) === 'refresh')

  if (access !== undefined) return noStore(NextResponse.next())
  if (refresh === undefined) {
    return isLogin ? noStore(NextResponse.next()) : deny(request, https)
  }

  // The access cookie expired (15 minutes) but the refresh cookie lives: renew the session.
  const result = await refreshSession({
    apiBaseUrl: env.API_BASE_URL,
    siteUrl: env.SITE_URL,
    refreshCookie: refresh,
    timeoutMs: REFRESH_TIMEOUT_MS,
  })

  if (!result.ok) {
    if (!isLogin) return deny(request, https)
    const response = NextResponse.next()
    expireSession(response, request, https)
    return noStore(response)
  }

  const fresh = result.setCookies.flatMap((header): ParsedSetCookie[] => {
    const parsed = parseSetCookie(header)
    return parsed !== undefined && sessionCookieBase(parsed.name) !== undefined ? [parsed] : []
  })

  // Pages and actions in this same request must already see the new cookies.
  for (const cookie of fresh) {
    if (cookie.deleted) request.cookies.delete(cookie.name)
    else request.cookies.set(cookie.name, cookie.value)
  }
  const response = NextResponse.next({ request })
  for (const cookie of fresh) {
    if (cookie.deleted) {
      response.cookies.set(cookie.name, '', expiredCookieOptions(cookie.name, https))
    } else {
      response.cookies.set(cookie.name, cookie.value, sessionCookieOptions(cookie, https))
    }
  }
  return noStore(response)
}
