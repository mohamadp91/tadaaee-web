'use server'

import { changePasswordRequest, updateProfileRequest } from '@/lib/api/endpoints/users'
import { assertPermission } from '@/lib/auth/session'
import { createAction } from '@/lib/errors/safe-action'
import { changePasswordInputSchema, updateProfileInputSchema } from '@/schemas/user.schema'

const authorize = async () => {
  await assertPermission('profile.manage')
}

/** Only the display name is editable (backend PATCH /admin/profile). */
export const updateProfileAction = createAction({
  name: 'profile.update',
  schema: updateProfileInputSchema,
  authorize,
  handler: async ({ displayName }) => (await updateProfileRequest({ displayName })).user,
})

/**
 * A wrong current password comes back as 401 INVALID_CREDENTIALS from the backend. It is shown as
 * its message; it does NOT mean the session ended, so nothing here signs the person out.
 */
export const changePasswordAction = createAction({
  name: 'profile.changePassword',
  schema: changePasswordInputSchema,
  authorize,
  handler: async ({ currentPassword, password }) => {
    await changePasswordRequest({ currentPassword, password })
  },
})
