export const REDACTED = '[REDACTED]'

/**
 * Keys whose values never reach the log, at any depth. The list extends the backend's, adding
 * personal data (phone, email) because the front end handles sign-in and review forms.
 */
const SENSITIVE_KEYS = new Set(
  [
    'password',
    'newPassword',
    'currentPassword',
    'token',
    'accessToken',
    'refreshToken',
    'csrfToken',
    'otp',
    'otpCode',
    'verificationCode',
    'secret',
    'apiKey',
    'authorization',
    'cookie',
    'set-cookie',
    'session',
    'sessionId',
    'phone',
    'email',
  ].map((key) => key.toLowerCase()),
)

const MAX_DEPTH = 6

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false
  const proto: unknown = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

/** Returns a deep copy that is safe to serialize: secrets masked, cycles and depth cut off. */
export function redact(value: unknown, depth = 0, seen: WeakSet<object> = new WeakSet()): unknown {
  if (typeof value !== 'object' || value === null) return value
  if (depth >= MAX_DEPTH) return '[Truncated]'
  if (seen.has(value)) return '[Circular]'
  seen.add(value)

  if (Array.isArray(value)) return value.map((item) => redact(item, depth + 1, seen))
  if (!isPlainObject(value)) return String(value)

  const copy: Record<string, unknown> = {}
  for (const [key, inner] of Object.entries(value)) {
    copy[key] = SENSITIVE_KEYS.has(key.toLowerCase()) ? REDACTED : redact(inner, depth + 1, seen)
  }
  return copy
}
