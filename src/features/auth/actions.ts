'use server'

import { z } from 'zod'

import { routes } from '@/config/routes'
import { logoutRequest, signInRequest } from '@/lib/api/endpoints/auth'
import { clearSessionCookies, relayBackendCookies } from '@/lib/auth/cookies'
import { safeNextPath } from '@/lib/auth/guards'
import { createAction } from '@/lib/errors/safe-action'
import { rethrowFrameworkErrors } from '@/lib/next-compat'
import { signInInputSchema } from '@/schemas/auth.schema'

/**
 * Sign-in is email and password only (backend decision 0003). The backend's cookies are relayed
 * onto this site; a wrong credential comes back as the backend's own message, unchanged.
 */
export const loginAction = createAction({
  name: 'auth.login',
  schema: signInInputSchema,
  handler: async ({ email, password, next }) => {
    await signInRequest({ email, password }, relayBackendCookies)
    return { destination: safeNextPath(next) }
  },
  redirectTo: (data) => data.destination,
})

/** Clears the cookies even when the backend call fails, then goes to the login page. */
export const logoutAction = createAction({
  name: 'auth.logout',
  schema: z.object({}),
  handler: async (_input, context) => {
    try {
      await logoutRequest()
    } catch (error) {
      rethrowFrameworkErrors(error)
      context.logger.warn('Backend sign-out failed; clearing cookies anyway', { err: error })
    }
    await clearSessionCookies()
  },
  redirectTo: () => routes.admin.login(),
})
