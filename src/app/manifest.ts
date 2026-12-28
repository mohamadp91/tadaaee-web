import type { MetadataRoute } from 'next'
import { getTranslations } from 'next-intl/server'
import { siteConfig } from '@/config/site'
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const [common, seo] = await Promise.all([getTranslations('common'), getTranslations('seo')])
  return {
    name: common('siteName'),
    short_name: common('siteName'),
    description: seo('manifestDescription'),
    lang: 'fa',
    dir: 'rtl',
    start_url: '/',
    display: 'standalone',
    background_color: siteConfig.themeColor,
    theme_color: siteConfig.brandColor,
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  }
}
