import { z } from 'zod'

import { normalizeDigits } from '@/lib/format/normalize-fa'
import { vKey } from '@/lib/i18n/validation-message'

import { pageOf, slugText } from './editorial.schema'
import { requiredText } from './primitives'

export const authorSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  name: z.string(),
  bio: z.string().nullable(),
  portraitMediaId: z.uuid().nullable(),
  teamTitle: z.string().nullable(),
  teamOrder: z.number().int(),
  userId: z.uuid().nullable(),
})
export const authorAdminPageSchema = pageOf(authorSchema)

const teamOrderText = z
  .string()
  .transform(normalizeDigits)
  .pipe(
    z
      .string()
      .regex(/^\d{1,4}$/, vKey('invalid'))
      .refine((value) => Number(value) <= 1000, vKey('invalid')),
  )

export const authorFormSchema = z.object({
  name: requiredText(100),
  slug: slugText,
  bio: z
    .string()
    .trim()
    .max(5000, vKey('maxLength', { max: 5000 })),
  portraitMediaId: z.string(),
  teamTitle: z
    .string()
    .trim()
    .max(100, vKey('maxLength', { max: 100 })),
  teamOrder: teamOrderText,
  userId: z.string(),
})

const authorWrite = {
  name: requiredText(100),
  slug: slugText,
  bio: z.string().trim().max(5000).nullable(),
  portraitMediaId: z.uuid().nullable(),
  teamTitle: z.string().trim().min(1).max(100).nullable(),
  teamOrder: z.number().int().min(0).max(1000),
  userId: z.uuid().nullable(),
}
export const createAuthorInputSchema = z.object(authorWrite)
export const updateAuthorInputSchema = z.object({ id: z.uuid(), ...authorWrite })

export const termKindSchema = z.enum(['category', 'tag'])
export const termSchema = z.object({ id: z.uuid(), slug: z.string(), name: z.string() })
export const termListSchema = z.array(termSchema)
export const termFormSchema = z.object({ name: requiredText(100), slug: slugText })
export const createTermInputSchema = termFormSchema.extend({ kind: termKindSchema })
export const updateTermInputSchema = createTermInputSchema.extend({ id: z.uuid() })
export const deleteTermInputSchema = z.object({ kind: termKindSchema, id: z.uuid() })
