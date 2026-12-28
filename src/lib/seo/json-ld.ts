import 'server-only'

import type { PostDetail } from '@/schemas/post.schema'

import { absoluteUrl } from './canonical'

type JsonLd = Record<string, unknown>

export function websiteLd(name: string, description: string): JsonLd[] {
  const url = absoluteUrl('/')
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name,
      description,
      url,
      inLanguage: 'fa',
      potentialAction: {
        '@type': 'SearchAction',
        target: `${absoluteUrl('/search')}?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    { '@context': 'https://schema.org', '@type': 'Organization', name, url },
  ]
}

export function breadcrumbLd(items: readonly { name: string; path: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function articleLd(
  post: PostDetail,
  context: { path: string; section: string; siteName: string; description: string },
): JsonLd {
  const isoDuration = (seconds: number) =>
    `PT${Math.floor(seconds / 60)}M${Math.floor(seconds % 60)}S`
  const media = post.media.flatMap((item): JsonLd[] => {
    if (item.kind === 'audio') {
      return [
        {
          '@type': 'AudioObject',
          contentUrl: absoluteUrl(item.url),
          ...(item.durationSec == null ? {} : { duration: isoDuration(item.durationSec) }),
        },
      ]
    }
    if (item.kind === 'video') {
      return [
        {
          '@type': 'VideoObject',
          name: item.title ?? post.title,
          contentUrl: absoluteUrl(item.url),
          uploadDate: post.publishedAt,
          ...(item.durationSec == null ? {} : { duration: isoDuration(item.durationSec) }),
        },
      ]
    }
    return []
  })
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: context.description,
    inLanguage: 'fa',
    url: absoluteUrl(context.path),
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    articleSection: context.section,
    author: {
      '@type': 'Person',
      name: post.contentAuthor ?? `${post.author.firstName} ${post.author.lastName}`.trim(),
    },
    publisher: { '@type': 'Organization', name: context.siteName },
    ...(post.cover?.kind === 'image' ? { image: absoluteUrl(post.cover.url) } : {}),
    ...(media.length > 0 ? { associatedMedia: media } : {}),
  }
}
