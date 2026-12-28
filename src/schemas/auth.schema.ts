import { z } from 'zod'

import { PASSWORD_MAX_LENGTH } from '@/config/auth'
import { ROLES } from '@/config/permissions'
import { vKey } from '@/lib/i18n/validation-message'

import { emailText } from './primitives'

export const roleSchema = z.enum(ROLES)

/** What sign-in and /me return: no id (backend auth.service publicUser). */
export const sessionUserSchema = z.object({
  email: z.string(),
  displayName: z.string(),
  role: roleSchema,
})

/** `csrfToken` equals the csrf cookie; the front end uses the cookie and ignores the body copy. */
export const signInResultSchema = z.object({ user: sessionUserSchema, csrfToken: z.string() })
export const meSchema = z.object({ user: sessionUserSchema })

const passwordField = z
  .string({ error: vKey('required') })
  .min(1, vKey('required'))
  .max(PASSWORD_MAX_LENGTH, vKey('maxLength', { max: PASSWORD_MAX_LENGTH }))

export const signInFormSchema = z.object({ email: emailText, password: passwordField })

/** The action also receives the return path; it is validated again on the server. */
export const signInInputSchema = signInFormSchema.extend({ next: z.string().max(512).optional() })

export { passwordField as currentPasswordField }
