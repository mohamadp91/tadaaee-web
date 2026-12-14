import type { Instrumentation } from 'next'

import { env } from '@/config/env'
import { logger } from '@/lib/logger/server-logger'

/** Fail at server start, not on the first request, when the configuration is invalid. */
export function validateConfigAtStartup(): void {
  logger.info('Server starting', { apiMode: env.API_MODE, logLevel: env.LOG_LEVEL })
}

/** Every unhandled error from rendering, route handlers and actions ends up in the log. */
export function reportRequestError(
  ...[error, request, context]: Parameters<Instrumentation.onRequestError>
): void {
  logger.error('Unhandled request error', {
    err: error,
    path: request.path,
    method: request.method,
    routePath: context.routePath,
    routeType: context.routeType,
    routerKind: context.routerKind,
  })
}
