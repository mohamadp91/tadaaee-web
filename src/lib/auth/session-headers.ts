import 'server-only'

import { cookies } from 'next/headers'

import { env } from '@/config/env'

import { sessionCookieBase } from './set-cookie'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * Headers that make a server-side call look like the person's own session to the backend:
 * the access and csrf cookies (never the refresh cookie), and for unsafe methods the Origin
 * the backend allows plus X-CSRF-Token equal to the csrf cookie (backend csrf.ts).
 */
export async function buildSessionHeaders(method: string): Promise<Record<string, string>> {
  const store = await cookies()
  const pairs: string[] = []
  let csrf: string | undefined

  for (const { name, value } of store.getAll()) {
    const base = sessionCookieBase(name)
    if (base === undefined || base === 'refresh') continue
    pairs.push(`${name}=${value}`)
    if (base === 'csrf') csrf = value
  }

  const headers: Record<string, string> = {}
  if (pairs.length > 0) headers.Cookie = pairs.join('; ')
  if (!SAFE_METHODS.has(method.toUpperCase())) {
    headers.Origin = env.SITE_URL
    if (csrf !== undefined) headers['X-CSRF-Token'] = csrf
  }
  return headers
}
