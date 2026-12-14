import { buildCsp, type CspOptions } from './csp'

export interface HeaderEntry {
  readonly key: string
  readonly value: string
}

/** Security headers for every response. Contract section 3 (lib/security). */
export function securityHeaders(options: CspOptions): HeaderEntry[] {
  return [
    { key: 'Content-Security-Policy', value: buildCsp(options) },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    // Legacy equivalent of frame-ancestors 'none' for older browsers.
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    {
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
    // HSTS is meaningless (and sticky) on plain-http development, so production only.
    ...(options.isDevelopment
      ? []
      : [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }]),
  ]
}
