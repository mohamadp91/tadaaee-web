import 'server-only'

import { MEDIA_PAGE_SIZE } from '@/config/media'
import { mediaItemSchema, mediaPageSchema } from '@/schemas/editorial.schema'

import { apiGet, apiPost } from '../server-client'

export const fetchMediaPage = (cursor: string | undefined) =>
  apiGet('/admin/media', {
    schema: mediaPageSchema,
    withSession: true,
    query: { limit: MEDIA_PAGE_SIZE, cursor },
  })

export const uploadMediaRequest = (bytes: ArrayBuffer, contentType: string) =>
  apiPost('/admin/media', {
    schema: mediaItemSchema,
    withSession: true,
    rawBody: bytes,
    contentType,
  })
