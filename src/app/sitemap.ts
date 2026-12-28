import type { MetadataRoute } from 'next'
import { POST_TYPES } from '@/config/post-types'
import { routes } from '@/config/routes'
import { siteConfig } from '@/config/site'
import { loadSitemapEntries } from '@/features/posts'
import { absoluteUrl } from '@/lib/seo/canonical'
export const dynamic = 'force-dynamic'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await loadSitemapEntries()
  const fixed = [
    routes.home(),
    ...POST_TYPES.map((type) => routes.type(type)),
    routes.about(),
    routes.author(siteConfig.authorSlug),
    routes.roshna(),
  ]
  return [
    ...fixed.map((path) => ({ url: absoluteUrl(path) })),
    ...posts.map((post) => ({
      url: absoluteUrl(routes.post(post.type, post.slug)),
      lastModified: post.lastModified,
    })),
  ]
}
