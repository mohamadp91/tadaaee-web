import 'server-only'

import { env } from '@/config/env'

import type { Transport } from '../types'
import { errorResponse } from './envelope'
import { handlers } from './handlers'

export const mockTransport: Transport = async (url, init) => {
  const basePath = new URL(env.API_BASE_URL).pathname.replace(/\/+$/, '')
  const path = url.pathname.startsWith(basePath)
    ? url.pathname.slice(basePath.length)
    : url.pathname
  const method = (init.method ?? 'GET').toUpperCase()

  for (const route of handlers) {
    if (route.method !== method) continue
    const match = route.pattern.exec(path)
    if (match !== null) return route.handler({ path, url }, match)
  }
  return errorResponse(path, {
    status: 404,
    code: 'ROUTE_NOT_FOUND',
    message: 'نشانی درخواستی وجود ندارد.',
  })
}
