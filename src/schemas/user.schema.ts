import { z } from 'zod'

import { DISPLAY_NAME_MAX_LENGTH, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@/config/auth'
import { vKey } from '@/lib/i18n/validation-message'

import { currentPasswordField, roleSchema } from './auth.schema'
import { emailText, requiredText } from './primitives'

/** Admin view of a user (backend user.repository publicFields). */
export const adminUserSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  displayName: z.string(),
  role: roleSchema,
  active: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const userListSchema = z.object({ items: z.array(adminUserSchema) })
export const userEnvelopeSchema = z.object({ user: adminUserSchema })

const displayName = requiredText(DISPLAY_NAME_MAX_LENGTH)

export const newPasswordText = z
  .string({ error: vKey('required') })
  .min(PASSWORD_MIN_LENGTH, vKey('minLength', { min: PASSWORD_MIN_LENGTH }))
  .max(PASSWORD_MAX_LENGTH, vKey('maxLength', { max: PASSWORD_MAX_LENGTH }))

export const createUserInputSchema = z.object({
  displayName,
  email: emailText,
  role: roleSchema,
  password: newPasswordText,
})

export const editUserFormSchema = z.object({ displayName, role: roleSchema })

export const updateUserInputSchema = z
  .object({
    id: z.uuid(),
    displayName: displayName.optional(),
    role: roleSchema.optional(),
    active: z.boolean().optional(),
  })
  .refine(
    (value) =>
      value.displayName !== undefined || value.role !== undefined || value.active !== undefined,
    vKey('invalid'),
  )

export const resetPasswordFormSchema = z.object({ password: newPasswordText })
export const resetPasswordInputSchema = resetPasswordFormSchema.extend({ id: z.uuid() })

export const updateProfileInputSchema = z.object({ displayName })

export const changePasswordFormSchema = z
  .object({
    currentPassword: currentPasswordField,
    password: newPasswordText,
    confirmPassword: z.string({ error: vKey('required') }).min(1, vKey('required')),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ['confirmPassword'],
    message: vKey('mismatch'),
  })

export const changePasswordInputSchema = changePasswordFormSchema
