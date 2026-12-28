import 'server-only'

import { cache } from 'react'

import { can, type Permission } from '@/config/permissions'
import { fetchMe } from '@/lib/api/endpoints/auth'
import { ApiError } from '@/lib/errors/api-error'
import { AppError } from '@/lib/errors/app-error'
import { rethrowFrameworkErrors } from '@/lib/next-compat'
import type { SessionUser } from '@/types/auth'

import { hasAccessCookie } from './cookies'

/**
 * The signed-in person, or null. One backend call per request (React cache). Server Components
 * cannot write cookies, so a missing access cookie is refreshed earlier by src/proxy.ts.
 * A 401 means the session is gone; any other failure is a real error and is not turned into
 * "signed out".
 */
export const getSession = cache(async (): Promise<SessionUser | null> => {
  if (!(await hasAccessCookie())) return null
  try {
    return (await fetchMe()).user
  } catch (error) {
    rethrowFrameworkErrors(error)
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
})

/** Step 1 of every admin action (contract 12.2): who is calling, and may they. */
export async function assertPermission(permission: Permission): Promise<SessionUser> {
  const user = await getSession()
  if (user === null) throw new AppError('unauthorized')
  if (!can(user.role, permission)) throw new AppError('forbidden')
  return user
}
