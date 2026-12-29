import 'server-only'

import { z } from 'zod'

import { env } from '@/config/env'
import { siteConfig } from '@/config/site'
import { ApiError } from '@/lib/errors/api-error'
import { AppError, type AppErrorKind } from '@/lib/errors/app-error'
import { buildSessionHeaders } from '@/lib/auth/session-headers'
import { createCorrelationId, logger } from '@/lib/logger/server-logger'
import { rethrowFrameworkErrors } from '@/lib/next-compat'
import { apiErrorBodySchema, apiSuccessSchema } from '@/schemas/api.schema'

import { getTransport } from './transport'

/**
 * The only way the front end talks to the backend (contract section 12.1). Server-only: the
 * backend URL never reaches the browser. It builds the URL from API_BASE_URL, forwards locale and
 * a correlation id, applies a timeout and one retry for GETs, parses the envelope and `data` with
 * the caller's Zod schema, and turns every failure into ApiError (backend answered) or AppError
 * (it did not, or the answer was unusable).
 */

/** Reads default to no-store: nothing is cached unless the caller opts in with tags. */
export type CachePolicy =
  'no-store' | { readonly tags: readonly string[]; readonly revalidate?: number | false }

export type QueryValue = string | number | boolean | undefined

export interface ApiRequestOptions<S extends z.ZodType> {
  /** Parses the envelope's `data`. For responses without a body (204) use z.undefined(). */
  readonly schema: S
  readonly query?: Readonly<Record<string, QueryValue>>
  readonly body?: unknown
  /** GET only. Mutations are never cached. */
  readonly cache?: CachePolicy
  readonly requestId?: string
  readonly signal?: AbortSignal
  readonly headers?: Readonly<Record<string, string>>
  /** Admin calls: forward the person's session cookies, Origin and X-CSRF-Token. */
  readonly withSession?: boolean
  /** Runs after a successful response, before parsing. Used to relay Set-Cookie. */
  readonly onResponse?: (response: Response) => void | Promise<void>
  /** Raw request body (image upload). Sent with `contentType` instead of JSON. */
  readonly rawBody?: ArrayBuffer
  readonly contentType?: string
}

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

const RETRY_DELAY_MS = 200
const RETRYABLE_STATUS = new Set([502, 503, 504])
/** Paths come from endpoint functions, never from people. Encode every dynamic segment there. */
const SAFE_PATH = /^\/[A-Za-z0-9\-._~%!$&'()*+,;=:@/]*$/

function buildUrl(path: string, query: ApiRequestOptions<z.ZodType>['query']): URL {
  let decoded = path
  try {
    decoded = decodeURIComponent(path)
  } catch {
    throw new AppError('unknown', { message: `Malformed API path: ${path}` })
  }
  if (!SAFE_PATH.test(path) || path.includes('//') || decoded.includes('..')) {
    throw new AppError('unknown', { message: `Unsafe API path: ${path}` })
  }

  const url = new URL(`${env.API_BASE_URL.replace(/\/+$/, '')}${path}`)
  for (const [name, value] of Object.entries(query ?? {})) {
    if (value !== undefined) url.searchParams.set(name, String(value))
  }
  return url
}

function cacheInit(method: Method, policy: CachePolicy | undefined): RequestInit {
  if (method !== 'GET' || policy === undefined || policy === 'no-store') {
    return { cache: 'no-store' }
  }
  return { next: { tags: [...policy.tags], revalidate: policy.revalidate ?? false } }
}

function kindForStatus(status: number): AppErrorKind {
  switch (status) {
    case 401:
      return 'unauthorized'
    case 403:
      return 'forbidden'
    case 404:
      return 'notFound'
    case 429:
      return 'rateLimited'
    default:
      return 'unknown'
  }
}

async function send(
  method: Method,
  url: URL,
  options: ApiRequestOptions<z.ZodType>,
  requestId: string,
): Promise<Response> {
  const sessionHeaders = options.withSession === true ? await buildSessionHeaders(method) : {}
  const headers = new Headers({
    Accept: 'application/json',
    'Accept-Language': siteConfig.defaultLocale,
    'X-Request-Id': requestId,
    ...sessionHeaders,
    ...options.headers,
  })

  const init: RequestInit = {
    method,
    headers,
    signal: AbortSignal.any([
      AbortSignal.timeout(env.API_REQUEST_TIMEOUT_MS),
      ...(options.signal === undefined ? [] : [options.signal]),
    ]),
    ...cacheInit(method, options.cache),
  }
  if (options.rawBody !== undefined && options.contentType !== undefined) {
    headers.set('Content-Type', options.contentType)
    init.body = options.rawBody
  } else if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json')
    init.body = JSON.stringify(options.body)
  }

  try {
    const transport = await getTransport()
    return await transport(url, init)
  } catch (error) {
    // Next signals "this render is dynamic" by throwing from fetch. Never swallow that.
    rethrowFrameworkErrors(error)
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new AppError('timeout', { cause: error })
    }
    throw new AppError('network', { cause: error })
  }
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return undefined
  }
}

async function toApiFailure(response: Response, requestId: string): Promise<Error> {
  const body = apiErrorBodySchema.safeParse(await readJson(response))
  if (!body.success) {
    // A gateway or proxy answered, not the backend: no envelope, so no backend text to show.
    return new AppError(kindForStatus(response.status), {
      message: `Backend returned HTTP ${response.status} without an error envelope`,
    })
  }
  return new ApiError({
    status: response.status,
    code: body.data.code,
    message: body.data.message,
    details: body.data.details,
    requestId: response.headers.get('x-request-id') ?? requestId,
  })
}

async function parseSuccess<S extends z.ZodType>(
  response: Response,
  schema: S,
): Promise<z.output<S>> {
  if (response.status === 204) {
    const empty = schema.safeParse(undefined)
    if (empty.success) return empty.data as z.output<S>
    throw new AppError('invalidResponse', { message: 'Expected a body but received 204' })
  }

  const json = await readJson(response)
  const result = apiSuccessSchema(schema).safeParse(json)
  if (!result.success) {
    throw new AppError('invalidResponse', {
      message: `Response did not match the expected shape: ${result.error.issues
        .slice(0, 3)
        .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
        .join('; ')}`,
      cause: result.error,
    })
  }
  return (result.data as { data: unknown }).data as z.output<S>
}

function isRetryable(error: unknown): boolean {
  if (error instanceof AppError) return error.kind === 'network' || error.kind === 'timeout'
  return error instanceof ApiError && RETRYABLE_STATUS.has(error.status)
}

async function execute<S extends z.ZodType>(
  method: Method,
  path: string,
  options: ApiRequestOptions<S>,
): Promise<z.output<S>> {
  const requestId = options.requestId ?? createCorrelationId()
  const url = buildUrl(path, options.query)
  const maxAttempts = method === 'GET' ? 2 : 1
  const started = performance.now()

  for (let attempt = 1; ; attempt++) {
    try {
      const response = await send(method, url, options, requestId)
      if (!response.ok) throw await toApiFailure(response, requestId)
      await options.onResponse?.(response)
      const data = await parseSuccess(response, options.schema)
      logger.debug('API request ok', {
        requestId,
        method,
        path,
        status: response.status,
        attempt,
        durationMs: Math.round(performance.now() - started),
      })
      return data
    } catch (error) {
      if (attempt < maxAttempts && isRetryable(error)) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
        continue
      }
      // Callers and actions log the failure with more context; this line is for tracing.
      logger.debug('API request failed', {
        requestId,
        method,
        path,
        attempt,
        durationMs: Math.round(performance.now() - started),
        err: error,
      })
      throw error
    }
  }
}

export const apiGet = <S extends z.ZodType>(path: string, options: ApiRequestOptions<S>) =>
  execute('GET', path, options)
export const apiPost = <S extends z.ZodType>(path: string, options: ApiRequestOptions<S>) =>
  execute('POST', path, options)
export const apiPatch = <S extends z.ZodType>(path: string, options: ApiRequestOptions<S>) =>
  execute('PATCH', path, options)
export const apiPut = <S extends z.ZodType>(path: string, options: ApiRequestOptions<S>) =>
  execute('PUT', path, options)
export const apiDelete = <S extends z.ZodType>(path: string, options: ApiRequestOptions<S>) =>
  execute('DELETE', path, options)

/** A GET whose answer is a file, not an envelope. Failures are still ApiError / AppError. */
export async function apiRaw(
  path: string,
  options: Pick<ApiRequestOptions<z.ZodType>, 'withSession' | 'requestId' | 'signal'> = {},
): Promise<Response> {
  const requestId = options.requestId ?? createCorrelationId()
  const response = await send(
    'GET',
    buildUrl(path, undefined),
    { schema: z.unknown(), headers: { Accept: 'image/*' }, ...options },
    requestId,
  )
  if (!response.ok) throw await toApiFailure(response, requestId)
  return response
}
