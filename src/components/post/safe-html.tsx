import 'server-only'
import { env } from '@/config/env'
import { sanitizePostHtml } from '@/lib/security/sanitize-html'
export function SafeHtml({
  html,
  className,
}: {
  html: string
  className?: string | undefined
}) {
  const clean = sanitizePostHtml(html, { cdnOrigin: env.CDN_ORIGIN })
  // The only raw HTML sink: sanitizePostHtml allowlists tags, attributes, and image origins.
  // eslint-disable-next-line react/no-danger
  return <div className={className} dangerouslySetInnerHTML={{ __html: clean }} />
}
