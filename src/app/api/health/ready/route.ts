import { getReadiness } from '@/lib/api/endpoints/health'
import { createCorrelationId, logger } from '@/lib/logger/server-logger'

export const dynamic = 'force-dynamic'

const noStore = { 'Cache-Control': 'no-store' }

/**
 * Readiness: can this server serve traffic, which includes reaching the backend. Mirrors the
 * backend's GET /health/ready (200 ready, 503 not). No internal detail is returned; the reason
 * is in the log under the same requestId.
 */
export async function GET() {
  const requestId = createCorrelationId()
  try {
    await getReadiness({ requestId })
    return Response.json({ status: 'ready' }, { headers: noStore })
  } catch (error) {
    logger.warn('Readiness check failed', { requestId, err: error })
    return Response.json({ status: 'unavailable' }, { status: 503, headers: noStore })
  }
}
