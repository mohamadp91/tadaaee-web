import { z } from 'zod'

export const LOG_LEVELS = ['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'] as const
export type LogLevel = (typeof LOG_LEVELS)[number]

export const REVALIDATE_SECRET_PLACEHOLDER = 'replace-with-a-random-secret-of-32-chars-or-more'

/** An empty value counts as unset, so `FOO=` in a .env file behaves like no line at all. */
const unsetWhenEmpty = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value

/** http(s) URL. Not z.httpUrl(): that one requires a TLD and rejects localhost and 127.0.0.1. */
const httpUrl = z.url({ protocol: /^https?$/ })

const isLoopback = (url: string) =>
  ['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname)

/** An http(s) origin: scheme, host and optional port; no path, trailing slash, query or fragment. */
const origin = httpUrl.refine((value) => {
  const url = new URL(value)
  return url.pathname === '/' && url.search === '' && url.hash === '' && !value.endsWith('/')
}, 'must be an origin without a path, trailing slash, query or fragment')

const optionalOrigin = z.preprocess(unsetWhenEmpty, origin.optional())

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']),
    SITE_URL: origin,
    NEXT_PUBLIC_SITE_URL: optionalOrigin,
    API_BASE_URL: httpUrl,
    API_MODE: z.preprocess(unsetWhenEmpty, z.enum(['live', 'mock']).default('live')),
    API_REQUEST_TIMEOUT_MS: z.preprocess(
      unsetWhenEmpty,
      z.coerce.number().int().min(500).max(60_000).default(8000),
    ),
    REVALIDATE_SECRET: z.string().min(32),
    SESSION_COOKIE_NAME: z.preprocess(
      unsetWhenEmpty,
      z
        .string()
        .regex(/^[A-Za-z0-9_-]{1,64}$/)
        .default('tadaee_session'),
    ),
    CDN_ORIGIN: optionalOrigin,
    NEXT_PUBLIC_CDN_ORIGIN: optionalOrigin,
    UPLOAD_ORIGIN: optionalOrigin,
    ALLOW_INDEXING: z.preprocess(
      unsetWhenEmpty,
      z
        .enum(['true', 'false'])
        .default('false')
        .transform((value) => value === 'true'),
    ),
    LOG_LEVEL: z.preprocess(unsetWhenEmpty, z.enum(LOG_LEVELS).default('info')),
  })
  .superRefine((value, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: [path], message })

    if (value.NODE_ENV === 'production') {
      if (value.API_MODE === 'mock') issue('API_MODE', 'mock mode is not allowed in production')
      if (value.REVALIDATE_SECRET === REVALIDATE_SECRET_PLACEHOLDER) {
        issue('REVALIDATE_SECRET', 'the example placeholder must be replaced in production')
      }
      // Loopback is allowed so a production build can be previewed on a developer machine.
      if (!value.SITE_URL.startsWith('https://') && !isLoopback(value.SITE_URL)) {
        issue('SITE_URL', 'must use https in production')
      }
    }
    if (value.NEXT_PUBLIC_SITE_URL !== undefined && value.NEXT_PUBLIC_SITE_URL !== value.SITE_URL) {
      issue('NEXT_PUBLIC_SITE_URL', 'must equal SITE_URL when both are set')
    }
    if (
      value.NEXT_PUBLIC_CDN_ORIGIN !== undefined &&
      value.NEXT_PUBLIC_CDN_ORIGIN !== value.CDN_ORIGIN
    ) {
      issue('NEXT_PUBLIC_CDN_ORIGIN', 'must equal CDN_ORIGIN when both are set')
    }
  })

export type Env = Readonly<z.infer<typeof envSchema>>

/** Thrown at startup. Names the variable and the problem, never the value. */
export class EnvError extends Error {
  constructor(readonly problems: readonly string[]) {
    super(`Invalid environment configuration:\n${problems.map((p) => `  - ${p}`).join('\n')}`)
    this.name = 'EnvError'
  }
}

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source)
  if (!result.success) {
    throw new EnvError(
      result.error.issues.map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`),
    )
  }
  return Object.freeze(result.data)
}
