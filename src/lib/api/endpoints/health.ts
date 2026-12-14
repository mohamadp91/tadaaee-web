import 'server-only'

import { livenessSchema, readinessSchema } from '@/schemas/health.schema'

import { apiGet } from '../server-client'

interface HealthOptions {
  readonly requestId?: string
}

/** GET /health/live: the backend process is running. */
export const getLiveness = (options: HealthOptions = {}) =>
  apiGet('/health/live', { schema: livenessSchema, ...options })

/** GET /health/ready: the backend's dependencies can serve traffic. 503 when they cannot. */
export const getReadiness = (options: HealthOptions = {}) =>
  apiGet('/health/ready', { schema: readinessSchema, ...options })
