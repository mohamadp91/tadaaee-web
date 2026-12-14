import 'client-only'

import type { ClientErrorReport } from '@/schemas/telemetry.schema'

const MAX_REPORTS_PER_PAGE_LOAD = 5
const seen = new Set<string>()

interface ClientErrorInput {
  readonly kind: ClientErrorReport['kind']
  readonly message: string
  readonly stack?: string | undefined
  readonly digest?: string | undefined
}

/**
 * Reports a browser-side error to POST /api/telemetry (contract section 16.4). At most five per
 * page load, de-duplicated by kind and message. Sends only the path, never the query string.
 * One of the two client network calls the project allows (the other is the file upload).
 */
export function reportClientError(input: ClientErrorInput): void {
  if (seen.size >= MAX_REPORTS_PER_PAGE_LOAD) return

  const message = (input.message === '' ? 'unknown' : input.message).slice(0, 500)
  const key = `${input.kind}:${message}`
  if (seen.has(key)) return
  seen.add(key)

  const payload: ClientErrorReport = {
    kind: input.kind,
    message,
    path: window.location.pathname.slice(0, 300),
    ...(input.stack === undefined ? {} : { stack: input.stack.slice(0, 4000) }),
    ...(input.digest === undefined ? {} : { digest: input.digest.slice(0, 64) }),
  }
  const body = JSON.stringify(payload)

  try {
    if (navigator.sendBeacon('/api/telemetry', new Blob([body], { type: 'application/json' })))
      return
  } catch {
    // fall through to fetch
  }
  void fetch('/api/telemetry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => undefined)
}
