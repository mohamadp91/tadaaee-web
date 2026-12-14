import 'server-only'

import { env } from '@/config/env'

import type { Transport } from './types'

const liveTransport: Transport = (url, init) => fetch(url, init)

/**
 * Picks the live backend or the development mock. The NODE_ENV check is a literal on purpose:
 * Next replaces it at build time, so in a production build the mock import is dead code and the
 * mock module is not emitted. env.ts also refuses API_MODE=mock when NODE_ENV is production.
 */
export async function getTransport(): Promise<Transport> {
  if (process.env.NODE_ENV !== 'production' && env.API_MODE === 'mock') {
    const { mockTransport } = await import('./mock/transport')
    return mockTransport
  }
  return liveTransport
}
