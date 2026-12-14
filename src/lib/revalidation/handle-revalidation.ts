import 'server-only'

import { env } from '@/config/env'
import { logger } from '@/lib/logger/server-logger'
import { revalidateTagsStale } from '@/lib/next-compat'
import { verifySignature } from '@/lib/security/hmac'
import { readBodyLimited } from '@/lib/security/read-body'
import { revalidateBodySchema } from '@/schemas/revalidate.schema'

const MAX_BYTES = 16 * 1024
const TOLERANCE_SECONDS = 5 * 60

function reject(status: number, reason: string): Response {
  // The reason goes to the log only; the caller learns nothing beyond the status code.
  logger.warn('Revalidation rejected', { status, reason })
  return new Response(null, { status })
}

/**
 * Signed cache-invalidation webhook for the backend (contract sections 12.3 and 22).
 * Headers: X-Timestamp (Unix seconds) and X-Signature: sha256=<hex of HMAC-SHA256 over
 * "<timestamp>.<raw body>">. Body: { "tags": [...] }.
 */
export async function handleRevalidationRequest(request: Request): Promise<Response> {
  const timestamp = request.headers.get('x-timestamp')
  const signature = request.headers.get('x-signature')
  if (timestamp === null || signature === null) return reject(401, 'missing signature headers')

  const body = await readBodyLimited(request, MAX_BYTES)
  if (body === null) return reject(413, 'body too large')

  const verdict = verifySignature({
    secret: env.REVALIDATE_SECRET,
    timestamp,
    signature,
    body,
    nowSeconds: Math.floor(Date.now() / 1000),
    toleranceSeconds: TOLERANCE_SECONDS,
  })
  if (verdict !== 'ok') return reject(401, `signature ${verdict}`)

  let json: unknown
  try {
    json = JSON.parse(body)
  } catch {
    return reject(400, 'invalid json')
  }
  const parsed = revalidateBodySchema.safeParse(json)
  if (!parsed.success) return reject(400, 'invalid body')

  revalidateTagsStale(parsed.data.tags)
  logger.info('Revalidation accepted', { tags: parsed.data.tags })
  return Response.json(
    { revalidated: parsed.data.tags.length },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
