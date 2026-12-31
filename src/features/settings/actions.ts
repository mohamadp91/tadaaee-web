'use server'

import { cacheTags } from '@/lib/api/cache-tags'
import { saveSiteRequest } from '@/lib/api/endpoints/site'
import { assertPermission } from '@/lib/auth/session'
import { createAction } from '@/lib/errors/safe-action'
import { siteSettingsSchema } from '@/schemas/site.schema'

export const saveSiteSettingsAction = createAction({
  name: 'settings.save',
  schema: siteSettingsSchema,
  authorize: async () => {
    await assertPermission('site_settings.manage')
  },
  revalidate: () => [cacheTags.settings],
  handler: (input) => saveSiteRequest(input),
})
