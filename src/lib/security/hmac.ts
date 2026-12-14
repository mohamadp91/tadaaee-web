import 'server-only'

import { createHmac, timingSafeEqual } from 'node:crypto'

export type SignatureVerdict = 'ok' | 'malformed' | 'expired' | 'mismatch'

/** HMAC-SHA256 over `<timestamp>.<raw body>`, hex encoded. The backend signs the same way. */
export function signPayload(secret: string, timestamp: string, body: string): string {
  return createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex')
}

interface VerifyInput {
  readonly secret: string
  /** The X-Timestamp header: Unix seconds. */
  readonly timestamp: string
  /** The X-Signature header: `sha256=<64 hex characters>`. */
  readonly signature: string
  readonly body: string
  readonly nowSeconds: number
  readonly toleranceSeconds: number
}

/** Checks format, then the replay window, then the signature in constant time. */
export function verifySignature(input: VerifyInput): SignatureVerdict {
  const match = /^sha256=([0-9a-f]{64})$/.exec(input.signature)
  if (match === null || !/^\d{1,12}$/.test(input.timestamp)) return 'malformed'

  if (Math.abs(input.nowSeconds - Number(input.timestamp)) > input.toleranceSeconds)
    return 'expired'

  const expected = Buffer.from(signPayload(input.secret, input.timestamp, input.body), 'hex')
  const received = Buffer.from(match[1] ?? '', 'hex')
  return expected.length === received.length && timingSafeEqual(expected, received)
    ? 'ok'
    : 'mismatch'
}
