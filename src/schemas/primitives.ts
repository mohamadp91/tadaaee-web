import { z } from 'zod'

import { vKey } from '@/lib/i18n/validation-message'

/** Reusable field schemas. Messages are validation keys, never text (contract section 6.3). */
export const requiredText = (max: number, min = 1) =>
  z
    .string({ error: vKey('required') })
    .trim()
    .min(min, min === 1 ? vKey('required') : vKey('minLength', { min }))
    .max(max, vKey('maxLength', { max }))

export const emailText = z
  .string({ error: vKey('required') })
  .trim()
  .min(1, vKey('required'))
  .max(254, vKey('maxLength', { max: 254 }))
  .pipe(z.email(vKey('email')))

export const safeUrl = z
  .string()
  .max(2048)
  .refine((value) => /^https?:\/\/|^\/(?!\/)/i.test(value))
