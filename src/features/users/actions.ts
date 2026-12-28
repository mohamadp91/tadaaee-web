'use server'

import {
  createUserRequest,
  resetPasswordRequest,
  updateUserRequest,
} from '@/lib/api/endpoints/users'
import { assertPermission } from '@/lib/auth/session'
import { createAction } from '@/lib/errors/safe-action'
import {
  createUserInputSchema,
  resetPasswordInputSchema,
  updateUserInputSchema,
} from '@/schemas/user.schema'

const authorize = async () => {
  await assertPermission('users.manage')
}

export const createUserAction = createAction({
  name: 'users.create',
  schema: createUserInputSchema,
  authorize,
  handler: async (input) => (await createUserRequest(input)).user,
})

export const updateUserAction = createAction({
  name: 'users.update',
  schema: updateUserInputSchema,
  authorize,
  handler: async ({ id, ...changes }) => (await updateUserRequest(id, changes)).user,
})

export const resetPasswordAction = createAction({
  name: 'users.resetPassword',
  schema: resetPasswordInputSchema,
  authorize,
  handler: async ({ id, password }) => {
    await resetPasswordRequest(id, { password })
  },
})
