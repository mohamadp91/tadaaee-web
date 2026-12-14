import 'server-only'

import { env } from '@/config/env'
import { logger } from '@/lib/logger/server-logger'
import { readBodyLimited } from '@/lib/security/read-body'
import { isSameOrigin } from '@/lib/security/same-origin'
import { clientErrorSchema } from '@/schemas/telemetry.schema'

const MAX_BYTES = 8 * 1024
const MAX_EVENTS_PER_MINUTE = 60

// A coarse cap on log volume per server instance. No per-visitor tracking on purpose: that would
// need personal data and is easy to spoof behind a proxy.
let windowStartedAt = 0
let eventsInWindow = 0

function withinRateLimit(now: number): boolean {
  if (now - windowStartedAt >= 60_000) {
    windowStartedAt = now
    eventsInWindow = 0
  }
  eventsInWindow += 1
  return eventsInWindow <= MAX_EVENTS_PER_MINUTE
}

/** Handles the browser error beacon (contract section 16.4). Always answers with an empty body. */
export async function handleClientErrorRequest(request: Request): Promise<Response> {
  if (!isSameOrigin(request, env.SITE_URL)) return new Response(null, { status: 403 })
  if (!(request.headers.get('content-type') ?? '').toLowerCase().startsWith('application/json')) {
    return new Response(null, { status: 400 })
  }

  const text = await readBodyLimited(request, MAX_BYTES)
  if (text === null) return new Response(null, { status: 413 })

  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return new Response(null, { status: 400 })
  }
  const report = clientErrorSchema.safeParse(json)
  if (!report.success) return new Response(null, { status: 400 })

  if (!withinRateLimit(Date.now())) return new Response(null, { status: 429 })

  logger.warn('Client error', {
    source: 'client',
    ...report.data,
    userAgent: (request.headers.get('user-agent') ?? '').slice(0, 200),
  })
  return new Response(null, { status: 204 })
}
