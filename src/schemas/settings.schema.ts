import { z } from 'zod'

import { mediaSchema } from './media.schema'
import { postTypeSchema } from './post-type.schema'
import { safeUrl } from './primitives'

export const siteSettingsSchema = z.object({
  hero: z.object({
    image: mediaSchema.nullish(),
    title: z.string().nullish(),
    subtitle: z.string().nullish(),
  }),
  contact: z.object({
    email: z.string().nullish(),
    phone: z.string().nullish(),
    socials: z.object({
      telegram: safeUrl.nullish(),
      instagram: safeUrl.nullish(),
      eitaa: safeUrl.nullish(),
    }),
  }),
  seoDefaults: z.object({ title: z.string().nullish(), description: z.string().nullish() }),
  defaultCovers: z.partialRecord(postTypeSchema, mediaSchema),
  roshna: z.object({ likes: z.number().int().nonnegative() }),
})
export type SiteSettings = z.infer<typeof siteSettingsSchema>
