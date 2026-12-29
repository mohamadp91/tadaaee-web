import 'server-only'

import { MEDIA_MIME_TYPES } from '@/config/media'
import { ApiError } from '@/lib/errors/api-error'
import { logger } from '@/lib/logger/server-logger'
import { rethrowFrameworkErrors } from '@/lib/next-compat'

import { apiRaw } from './server-client'

/**
 * Streams a backend image to the browser from this site's own origin. Only the three image types
 * the backend accepts are passed on, so a wrong answer can never become HTML on our origin.
 */
export async function relayImage(
  path: string,
  options: { readonly withSession: boolean; readonly cacheControl: string },
): Promise<Response> {
  try {
    const upstream = await apiRaw(path, { withSession: options.withSession })
    const type = upstream.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()
    if (type === undefined || !(MEDIA_MIME_TYPES as readonly string[]).includes(type)) {
      return new Response(null, { status: 502 })
    }
    return new Response(upstream.body, {
      status: 200,
      headers: {
        'Content-Type': type,
        'Cache-Control': options.cacheControl,
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    rethrowFrameworkErrors(error)
    const passThrough = error instanceof ApiError && [401, 403, 404].includes(error.status)
    logger.warn('Image relay failed', { path, err: error })
    return new Response(null, { status: passThrough ? error.status : 502 })
  }
}
