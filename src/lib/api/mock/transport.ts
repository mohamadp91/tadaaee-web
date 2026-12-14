import 'server-only'

import { env } from '@/config/env'

import type { Transport } from '../types'
import { errorResponse, successResponse } from './envelope'

interface MockContext {
  readonly path: string
  readonly url: URL
}

type MockHandler = (context: MockContext) => Response

/**
 * Fixtures keyed by "METHOD /path" (path relative to API_BASE_URL). Each branch adds the
 * endpoints it consumes; a missing route answers like the backend's ROUTE_NOT_FOUND.
 */
const routes: Readonly<Record<string, MockHandler>> = {
  'GET /health/live': ({ path }) =>
    successResponse(path, { status: 'up' }, { code: 'SERVICE_ALIVE', message: 'سرویس فعال است.' }),
  'GET /health/ready': ({ path }) =>
    successResponse(
      path,
      { status: 'ready' },
      { code: 'SERVICE_READY', message: 'سرویس آمادهٔ پذیرش درخواست است.' },
    ),
}

export const mockTransport: Transport = async (url, init) => {
  const basePath = new URL(env.API_BASE_URL).pathname.replace(/\/+$/, '')
  const path = url.pathname.startsWith(basePath)
    ? url.pathname.slice(basePath.length)
    : url.pathname
  const method = (init.method ?? 'GET').toUpperCase()

  const handler = routes[`${method} ${path}`]
  if (handler === undefined) {
    return errorResponse(path, {
      status: 404,
      code: 'ROUTE_NOT_FOUND',
      message: 'نشانی درخواستی وجود ندارد.',
    })
  }
  return handler({ path, url })
}
