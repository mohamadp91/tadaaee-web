import 'server-only'

import { siteSettingsResponseSchema } from '@/schemas/site.schema'

import { cacheTags } from '../cache-tags'
import { apiGet, apiPut } from '../server-client'

export const fetchPublicSite = () =>
  apiGet('/public/site', {
    schema: siteSettingsResponseSchema,
    cache: { tags: [cacheTags.settings] },
  })

export const fetchAdminSite = () =>
  apiGet('/admin/site-settings', { schema: siteSettingsResponseSchema, withSession: true })

export const saveSiteRequest = (body: {
  title: string
  description: string
  about: string
  socialLinks: { platform: string; url: string }[]
}) =>
  apiPut('/admin/site-settings', { schema: siteSettingsResponseSchema, withSession: true, body })
