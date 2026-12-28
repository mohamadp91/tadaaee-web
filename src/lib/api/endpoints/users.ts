import 'server-only'

import { z } from 'zod'

import { userEnvelopeSchema, userListSchema } from '@/schemas/user.schema'

import { apiGet, apiPatch, apiPost, apiPut } from '../server-client'

const noBody = z.undefined()
const userPath = (id: string) => `/admin/users/${encodeURIComponent(id)}`

export const fetchUsers = () =>
  apiGet('/admin/users', { schema: userListSchema, withSession: true })

export const createUserRequest = (body: {
  email: string
  displayName: string
  role: string
  password: string
}) => apiPost('/admin/users', { schema: userEnvelopeSchema, withSession: true, body })

export const updateUserRequest = (
  id: string,
  body: {
    displayName?: string | undefined
    role?: string | undefined
    active?: boolean | undefined
  },
) => apiPatch(userPath(id), { schema: userEnvelopeSchema, withSession: true, body })

export const resetPasswordRequest = (id: string, body: { password: string }) =>
  apiPut(`${userPath(id)}/password`, { schema: noBody, withSession: true, body })

export const updateProfileRequest = (body: { displayName: string }) =>
  apiPatch('/admin/profile', { schema: userEnvelopeSchema, withSession: true, body })

export const changePasswordRequest = (body: { currentPassword: string; password: string }) =>
  apiPut('/admin/profile', { schema: noBody, withSession: true, body })
