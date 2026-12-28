import 'server-only'

import { siteSettingsSchema } from '@/schemas/settings.schema'

import { cacheTags } from '../cache-tags'
import { apiGet } from '../server-client'

export function getPublicSettings() {
  return apiGet('/settings/public', {
    schema: siteSettingsSchema,
    cache: { tags: [cacheTags.settings], revalidate: 3600 },
  })
}
