import { relayImage } from '@/lib/api/relay'
import { isUuid } from '@/lib/security/uuid'

/** Public images (covers, article images): same origin, cacheable forever because bytes never change. */
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  if (!isUuid(id)) return new Response(null, { status: 404 })
  return relayImage(`/public/media/${id}`, {
    withSession: false,
    cacheControl: 'public, max-age=31536000, immutable',
  })
}
