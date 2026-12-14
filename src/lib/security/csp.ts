/**
 * Content-Security-Policy builder. Pure (no env, no server-only) so next.config.ts can import it.
 *
 * Trade-off, decided for branch 1 and recorded in docs/decisions.md: the policy is static, so
 * public pages stay statically rendered and cached (performance first). A static policy cannot
 * use nonces, which means script-src needs 'unsafe-inline' for Next's inline bootstrap scripts.
 * A nonce-based policy would force every page to render per request. Everything else is strict:
 * no plugins, no framing, no foreign base URI or form targets, no third-party scripts.
 */
export interface CspOptions {
  readonly isDevelopment: boolean
  /** Media CDN (images, audio, video, PDF). */
  readonly cdnOrigin: string | undefined
  /** Direct-upload storage origin, the only place the browser sends files to. */
  readonly uploadOrigin: string | undefined
}

export function buildCsp({ isDevelopment, cdnOrigin, uploadOrigin }: CspOptions): string {
  const cdn = cdnOrigin === undefined ? [] : [cdnOrigin]
  const upload = uploadOrigin === undefined ? [] : [uploadOrigin]

  const directives: Record<string, readonly string[]> = {
    'default-src': ["'self'"],
    // React refresh needs eval in development only.
    'script-src': ["'self'", "'unsafe-inline'", ...(isDevelopment ? ["'unsafe-eval'"] : [])],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:', ...cdn],
    'font-src': ["'self'"],
    'media-src': ["'self'", ...cdn],
    // Dev server hot reload uses a websocket.
    'connect-src': ["'self'", ...upload, ...(isDevelopment ? ['ws:', 'wss:'] : [])],
    // Video is a CDN file in a <video> element (contract amendment A6): no iframes anywhere.
    'frame-src': ["'none'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
    ...(isDevelopment ? {} : { 'upgrade-insecure-requests': [] }),
  }

  return Object.entries(directives)
    .map(([name, values]) => (values.length === 0 ? name : `${name} ${values.join(' ')}`))
    .join('; ')
}
