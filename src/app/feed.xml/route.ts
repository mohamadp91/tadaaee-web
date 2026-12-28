import { getTranslations } from 'next-intl/server'
import { routes } from '@/config/routes'
import { siteConfig } from '@/config/site'
import { loadNewestPosts } from '@/features/posts'
import { absoluteUrl } from '@/lib/seo/canonical'
import { displayName } from '@/lib/format/name'
export const dynamic = 'force-dynamic'
const escapeXml = (text: string): string =>
  text.replace(
    /[<>&'"]/g,
    (char) =>
      ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[char] ?? char,
  )
export async function GET() {
  const [seo, tt, posts] = await Promise.all([
    getTranslations('seo'),
    getTranslations('postTypes'),
    loadNewestPosts(siteConfig.feedLimit),
  ])
  const items = posts
    .map((post) => {
      const link = absoluteUrl(routes.post(post.type, post.slug))
      return `<item><title>${escapeXml(post.title)}</title><link>${escapeXml(link)}</link><guid isPermaLink="true">${escapeXml(link)}</guid><pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate><dc:creator>${escapeXml(post.contentAuthor ?? displayName(post.author))}</dc:creator><category>${escapeXml(tt(`${post.type}.name`))}</category><description>${escapeXml(post.excerpt ?? post.subtitle ?? '')}</description></item>`
    })
    .join('')
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escapeXml(seo('feedTitle'))}</title><link>${escapeXml(absoluteUrl('/'))}</link><description>${escapeXml(seo('feedDescription'))}</description><language>fa</language><atom:link href="${escapeXml(absoluteUrl('/feed.xml'))}" rel="self" type="application/rss+xml"/>${items}</channel></rss>`
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
