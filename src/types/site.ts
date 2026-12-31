import type { z } from 'zod'

import type { siteSettingsResponseSchema } from '@/schemas/site.schema'

export type SiteSettings = z.infer<typeof siteSettingsResponseSchema>
