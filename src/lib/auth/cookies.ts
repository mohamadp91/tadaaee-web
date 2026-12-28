import 'server-only'

import { cookies } from 'next/headers'

import { env } from '@/config/env'

import {
  expiredCookieOptions,
  parseSetCookie,
  sessionCookieBase,
  sessionCookieOptions,
} from './set-cookie'

const siteIsHttps = () => env.SITE_URL.startsWith('https://')

/** Copies the backend's session cookies onto this site. Server Actions and Route Handlers only. */
export async function relayBackendCookies(response: Response): Promise<void> {
  const store = await cookies()
  for (const header of response.headers.getSetCookie()) {
    const parsed = parseSetCookie(header)
    if (parsed === undefined || sessionCookieBase(parsed.name) === undefined) continue
    if (parsed.deleted) store.set(parsed.name, '', expiredCookieOptions(parsed.name, siteIsHttps()))
    else store.set(parsed.name, parsed.value, sessionCookieOptions(parsed, siteIsHttps()))
  }
}

export async function clearSessionCookies(): Promise<void> {
  const store = await cookies()
  for (const { name } of store.getAll()) {
    if (sessionCookieBase(name) !== undefined) {
      store.set(name, '', expiredCookieOptions(name, siteIsHttps()))
    }
  }
}

export async function hasAccessCookie(): Promise<boolean> {
  const store = await cookies()
  return store.getAll().some(({ name }) => sessionCookieBase(name) === 'access')
}
