import 'server-only'

import type { z } from 'zod'

import { createCorrelationId, logger, type Logger } from '@/lib/logger/server-logger'
import { expireTagsNow, redirectTo, rethrowFrameworkErrors } from '@/lib/next-compat'

import { ApiError } from './api-error'
import { AppError } from './app-error'
import { mapError } from './map-error'
import { failWith, succeed, type ActionResult } from './result'

export interface ActionContext {
  /** Sent to the backend as X-Request-Id and present on every log line of this action. */
  readonly requestId: string
  readonly logger: Logger
}

export interface ActionDefinition<S extends z.ZodType, R> {
  /** Stable name for logs, for example 'posts.publish'. */
  readonly name: string
  readonly schema: S
  /** Step 1: authenticate and authorize. Throw AppError('unauthorized' | 'forbidden') to refuse. */
  readonly authorize?: (context: ActionContext) => Promise<void>
  /** Step 3: call the backend. Never trust the client: `input` is the validated value. */
  readonly handler: (input: z.output<S>, context: ActionContext) => Promise<R>
  /** Step 5: cache tags to expire after success. */
  readonly revalidate?: (input: z.output<S>, data: R) => readonly string[]
  /** Step 5: where to send the person after success. Runs outside try/catch, as Next requires. */
  readonly redirectTo?: (data: R) => string
}

function isExpected(error: unknown): boolean {
  if (error instanceof ApiError) return error.status < 500
  return (
    error instanceof AppError && ['unauthorized', 'forbidden', 'rateLimited'].includes(error.kind)
  )
}

/**
 * Wraps a mutation (contract section 12.2): authorize, validate with Zod, call the backend, map
 * errors, revalidate, then return or redirect. Failures are logged with a correlation id and
 * returned as ActionResult; framework control flow (redirect, notFound) is re-thrown untouched.
 */
export function createAction<S extends z.ZodType, R>(definition: ActionDefinition<S, R>) {
  return async (rawInput: z.input<S>): Promise<ActionResult<R>> => {
    const requestId = createCorrelationId()
    const context: ActionContext = {
      requestId,
      logger: logger.child({ requestId, action: definition.name }),
    }

    let input: z.output<S>
    let data: R
    try {
      await definition.authorize?.(context)

      const parsed = definition.schema.safeParse(rawInput)
      if (!parsed.success) return failWith(await mapError(parsed.error))
      input = parsed.data as z.output<S>

      data = await definition.handler(input, context)
    } catch (error) {
      rethrowFrameworkErrors(error)
      if (isExpected(error)) context.logger.warn('Action refused', { err: error })
      else context.logger.error('Action failed', { err: error })
      return failWith(await mapError(error))
    }

    expireTagsNow(definition.revalidate?.(input, data) ?? [])
    if (definition.redirectTo !== undefined) redirectTo(definition.redirectTo(data))
    return succeed(data)
  }
}
