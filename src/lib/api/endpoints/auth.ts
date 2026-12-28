import 'server-only'

import { z } from 'zod'

import { meSchema, signInResultSchema } from '@/schemas/auth.schema'

import { apiGet, apiPost } from '../server-client'

export function signInRequest(
  body: { email: string; password: string },
  onResponse: (response: Response) => Promise<void>,
) {
  return apiPost('/admin/auth/sign-in', { schema: signInResultSchema, body, onResponse })
}

export const logoutRequest = () =>
  apiPost('/admin/auth/logout', { schema: z.undefined(), withSession: true })

export const fetchMe = () => apiGet('/admin/auth/me', { schema: meSchema, withSession: true })
