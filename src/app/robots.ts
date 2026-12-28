import type { MetadataRoute } from 'next'
import { env } from '@/config/env'
import { absoluteUrl } from '@/lib/seo/canonical'
export const dynamic = 'force-dynamic'
export default function robots(): MetadataRoute.Robots {
  if (!env.ALLOW_INDEXING || env.NODE_ENV !== 'production')
    return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/search'] },
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
