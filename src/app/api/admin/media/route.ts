import { env } from '@/config/env'
import { MEDIA_MAX_BYTES, MEDIA_MIME_TYPES } from '@/config/media'
import { uploadMediaRequest } from '@/lib/api/endpoints/media'
import { authFailureStatus } from '@/lib/auth/http'
import { assertPermission } from '@/lib/auth/session'
import { ApiError } from '@/lib/errors/api-error'
import { logger } from '@/lib/logger/server-logger'
import { rethrowFrameworkErrors } from '@/lib/next-compat'
import { isSameOrigin } from '@/lib/security/same-origin'

const fail = (status: number, code: string, message?: string) =>
  Response.json({ ok: false, code, ...(message === undefined ? {} : { message }) }, { status })

/**
 * Image upload. Server Actions are capped at 1 MB by default, so the browser posts the raw file
 * here and this route relays it to the backend with the session, Origin and CSRF headers.
 * Same-origin only; text for backend refusals is the backend's, everything else is a code the
 * browser turns into text.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request, new URL(env.SITE_URL).origin)) return fail(403, 'forbidden')

  try {
    await assertPermission('content.create')
  } catch (error) {
    const status = authFailureStatus(error)
    if (status === undefined) throw error
    return fail(status, status === 401 ? 'unauthorized' : 'forbidden')
  }

  const contentType = request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() ?? ''
  if (!(MEDIA_MIME_TYPES as readonly string[]).includes(contentType)) {
    return fail(415, 'unsupportedType')
  }
  // Refuse before reading: a body without a declared size, or a big one, is never buffered.
  const length = Number(request.headers.get('content-length'))
  if (!Number.isFinite(length) || length <= 0) return fail(411, 'failed')
  if (length > MEDIA_MAX_BYTES) return fail(413, 'tooLarge')

  try {
    const bytes = await request.arrayBuffer()
    if (bytes.byteLength > MEDIA_MAX_BYTES) return fail(413, 'tooLarge')
    const media = await uploadMediaRequest(bytes, contentType)
    return Response.json({ ok: true, media }, { status: 201 })
  } catch (error) {
    rethrowFrameworkErrors(error)
    if (error instanceof ApiError) {
      return fail(
        error.status >= 400 && error.status < 600 ? error.status : 502,
        error.code,
        error.message,
      )
    }
    logger.warn('Image upload failed', { err: error })
    return fail(502, 'failed')
  }
}
