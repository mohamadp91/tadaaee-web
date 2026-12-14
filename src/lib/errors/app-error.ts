/**
 * Errors the front end itself raises: no usable answer came from the backend. Their user-facing
 * text comes from messages/fa/errors.json (by kind). Errors that the backend answered are ApiError.
 */
export type AppErrorKind =
  | 'network'
  | 'timeout'
  | 'invalidResponse'
  | 'unauthorized'
  | 'forbidden'
  | 'notFound'
  | 'rateLimited'
  | 'unknown'

export class AppError extends Error {
  readonly kind: AppErrorKind

  /** `message` is an English diagnostic for logs, never shown to people. */
  constructor(kind: AppErrorKind, options: { message?: string; cause?: unknown } = {}) {
    super(options.message ?? `App error: ${kind}`, { cause: options.cause })
    this.name = 'AppError'
    this.kind = kind
  }
}
