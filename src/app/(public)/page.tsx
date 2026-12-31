import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { JsonLd } from '@/components/seo/json-ld'
import { LandingPage, loadLanding } from '@/features/landing'
import { getShellData } from '@/features/site'
import { websiteLd } from '@/lib/seo/json-ld'
import { buildMetadata } from '@/lib/seo/metadata'
import { loadAuthor } from '@/features/posts'
import { siteConfig } from '@/config/site'

export async function generateMetadata(): Promise<Metadata> {
  const [common, seo, shell] = await Promise.all([
    getTranslations('common'),
    getTranslations('seo'),
    getShellData(),
  ])
  const description = shell.settings?.description
  return buildMetadata({
    title: shell.settings?.title ?? common('siteName'),
    description:
      description === undefined || description === '' ? seo('defaultDescription') : description,
    path: '/',
  })
}

export default async function HomePage() {
  const [common, seo, shell, data, author] = await Promise.all([
    getTranslations('common'),
    getTranslations('seo'),
    getShellData(),
    loadLanding(),
    loadAuthor(siteConfig.authorSlug),
  ])
  const description = shell.settings?.description
  return (
    <>
      {websiteLd(
        common('siteName'),
        description === undefined || description === '' ? seo('defaultDescription') : description,
      ).map((item, index) => (
        <JsonLd key={index} data={item} />
      ))}
      <LandingPage shell={shell} data={data} author={author} />
    </>
  )
}
