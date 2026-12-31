import 'server-only'

import { cookies } from 'next/headers'

import { VOTER_COOKIE_NAME } from '@/config/community'
import { env } from '@/config/env'
import { parseSetCookie } from '@/lib/auth/set-cookie'

export async function voterHeaders(): Promise<Record<string, string>> {
  const value = (await cookies()).get(VOTER_COOKIE_NAME)?.value
  return value === undefined ? {} : { Cookie: `${VOTER_COOKIE_NAME}=${value}` }
}

/** Server Actions only. */
export async function relayVoterCookie(response: Response): Promise<void> {
  for (const header of response.headers.getSetCookie()) {
    const parsed = parseSetCookie(header)
    if (parsed === undefined || parsed.name !== VOTER_COOKIE_NAME || parsed.deleted) continue
    ;(await cookies()).set(parsed.name, parsed.value, {
      httpOnly: true,
      secure: env.SITE_URL.startsWith('https://'),
      sameSite: 'lax',
      path: '/',
      ...(parsed.maxAge === undefined ? {} : { maxAge: parsed.maxAge }),
    })
  }
}
