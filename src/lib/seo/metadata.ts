import 'server-only'

import type { Metadata } from 'next'

import { absoluteUrl } from './canonical'

interface PageSeo {
  readonly title: string
  readonly description: string
  readonly path: string
  readonly kind?: 'website' | 'article'
  readonly image?: string | undefined
  readonly noindex?: boolean
  readonly publishedTime?: string | undefined
  readonly modifiedTime?: string | undefined
}

export function buildMetadata(seo: PageSeo): Metadata {
  const url = absoluteUrl(seo.path)
  const images = seo.image === undefined ? undefined : [{ url: seo.image }]
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: url },
    robots: seo.noindex === true ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url,
      locale: 'fa_IR',
      type: seo.kind ?? 'website',
      ...(images === undefined ? {} : { images }),
      ...(seo.publishedTime === undefined ? {} : { publishedTime: seo.publishedTime }),
      ...(seo.modifiedTime === undefined ? {} : { modifiedTime: seo.modifiedTime }),
    },
    twitter: {
      card: images === undefined ? 'summary' : 'summary_large_image',
      title: seo.title,
      description: seo.description,
      ...(images === undefined ? {} : { images: [seo.image as string] }),
    },
  }
}
