import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'

import { PostAside } from '@/features/community'
import { PostComments } from '@/features/community'
import { DoubleRule } from '@/components/ui/double-rule'
import { ArticleBody } from '@/components/post/article-body'
import { PoemBody } from '@/components/post/poem-body'
import { PostCompactItem } from '@/components/post/post-compact-item'
import { ShareButton } from '@/components/post/share-button'
import { JsonLd } from '@/components/seo/json-ld'
import { PostCover } from '@/components/ui/post-cover'
import { isPostType } from '@/config/post-types'
import { routes } from '@/config/routes'
import { loadPost, loadRelatedPosts } from '@/features/posts'
import { getShellData } from '@/features/site'
import { formatGregorian, formatJalali } from '@/lib/format/date'
import { displayName } from '@/lib/format/name'
import { decodeSegment } from '@/lib/http/search-params'
import { joinPostTypeNames } from '@/lib/i18n/post-type-label'
import { absoluteUrl } from '@/lib/seo/canonical'
import { articleLd, breadcrumbLd } from '@/lib/seo/json-ld'
import { buildMetadata } from '@/lib/seo/metadata'
import containerStyles from '@styles/layouts/container.module.css'

interface Props {
  params: Promise<{ type: string; slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type, slug } = await params
  if (!isPostType(type)) return {}
  const post = await loadPost(type, decodeSegment(slug))
  if (post === null) return {}
  const { settings } = await getShellData()
  const description = settings?.description
  return buildMetadata({
    title: post.seoTitle ?? post.title,
    description:
      post.seoDescription ??
      post.excerpt ??
      (description === undefined || description === '' ? '' : description),
    path: routes.post(post.type, post.slug),
    kind: 'article',
    image: post.cover?.kind === 'image' ? absoluteUrl(post.cover.url) : undefined,
    publishedTime: post.publishedAt,
  })
}

export default async function PostPage({ params }: Props) {
  const { type, slug: rawSlug } = await params
  if (!isPostType(type)) notFound()
  const slug = decodeSegment(rawSlug)
  const post = await loadPost(type, slug)
  if (post === null) notFound()
  // The backend finds a post by slug alone; a wrong type in the URL is a permanent redirect.
  if (post.type !== type) permanentRedirect(routes.post(post.type, post.slug))

  const [t, tt, common, media, seo, related] = await Promise.all([
    getTranslations('post'),
    getTranslations('postTypes'),
    getTranslations('common'),
    getTranslations('media'),
    getTranslations('seo'),
    loadRelatedPosts(post.type, post.id),
  ])

  const isPoem = post.type === 'shabahang'
  const name = tt(`${post.type}.name`)
  const secondary = tt(`${post.type}.secondary`)
  const authorName = displayName(post.author)
  const path = routes.post(post.type, post.slug)
  const header = (
    <>
      <h1
        className={
          isPoem
            ? 'my-2 font-display text-7xl leading-[1.15] font-bold md:text-[112px]'
            : 'mt-2.5 mb-2 font-display text-5xl leading-[1.2] font-bold text-balance md:text-[84px]'
        }
      >
        {post.title}
      </h1>
      {post.excerpt && !isPoem ? (
        <p className="mb-4 max-w-[760px] text-xl leading-[1.8] text-pretty text-ink-2 md:text-2xl">
          {post.excerpt}
        </p>
      ) : null}
      {isPoem ? <p className="text-2xl">{authorName}</p> : null}
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-ink-meta md:text-base">
        <Link href={routes.author(post.author.id)} className="font-bold text-ink hover:underline">
          {isPoem ? t('poet', { name: authorName }) : t('byAuthor', { name: authorName })}
        </Link>
        <span aria-hidden="true" className="text-gold">
          ·
        </span>
        <span>
          {t('created', {
            date: formatJalali(post.publishedAt),
            gregorian: formatGregorian(post.publishedAt),
          })}
        </span>
        {post.readingMinutes ? (
          <>
            <span aria-hidden="true" className="text-gold">
              ·
            </span>
            <span>{common('readingMinutes', { minutes: post.readingMinutes })}</span>
          </>
        ) : null}
      </p>
    </>
  )

  const aside = (
    <aside aria-label={t('aside')} className="lg:sticky lg:top-6 lg:w-[260px] lg:flex-none">
      <PostAside
        slug={post.slug}
        share={
          <div className="flex flex-col gap-2.5">
            <ShareButton
              title={post.title}
              labels={{ share: t('share'), copied: t('shareCopied') }}
            />
            <Link
              href={routes.author(post.author.id)}
              className="font-bold text-teal underline underline-offset-4"
            >
              {t('more', { name: authorName })}
            </Link>
          </div>
        }
      />
    </aside>
  )

  const terms = post.terms ?? []
  const tags =
    terms.length === 0 ? null : (
      <nav aria-label={t('tags')} className="mt-3 text-sm text-ink-meta">
        <span className="font-bold">{t('tags')}</span>
        <ul className="inline-flex flex-wrap gap-x-3">
          {terms.map((term) => (
            <li key={term.id}>
              <Link
                href={routes.search(
                  term.kind === 'category' ? { category: term.slug } : { tag: term.slug },
                )}
                className="text-teal underline underline-offset-4"
              >
                {term.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    )

  return (
    <article>
      <JsonLd
        data={articleLd(post, {
          path,
          section: name,
          siteName: common('siteName'),
          description: post.excerpt ?? '',
        })}
      />
      <JsonLd
        data={breadcrumbLd([
          { name: seo('breadcrumbHome'), path: routes.home() },
          { name: joinPostTypeNames(name, secondary), path: routes.type(post.type) },
          { name: post.title, path },
        ])}
      />
      <DoubleRule />

      {isPoem ? (
        <div className="bg-sage">
          <header className={`${containerStyles.wide} pt-12 md:pt-14`}>{header}</header>
          <div
            className={`${containerStyles.wide} flex flex-col gap-10 pt-10 pb-14 lg:flex-row lg:gap-20`}
          >
            <section aria-label={t('body')} className="lg:w-[520px]">
              <PoemBody html={post.contentHtml} />
              {tags}
            </section>
            {aside}
          </div>
        </div>
      ) : (
        <>
          <header className={`${containerStyles.wide} pt-12 md:pt-16`}>{header}</header>
          <div className={`${containerStyles.wide} pt-10`}>
            {post.cover === null || post.cover === undefined ? null : (
              <div className="mb-10 max-w-[1000px] md:mb-14">
                <PostCover
                  media={post.cover}
                  typeName={name}
                  alt={t('coverAlt', { title: post.title })}
                  className="aspect-[25/12] object-cover"
                  priority
                />
              </div>
            )}
            <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-14">
              <section aria-label={t('body')} className="lg:w-[620px]">
                <ArticleBody
                  html={post.contentHtml}
                  labels={{ open: media('image.open'), close: media('image.close') }}
                />
                {tags}
              </section>
              {aside}
            </div>
          </div>
        </>
      )}

      <div
        className={`${containerStyles.wide} flex flex-col gap-12 pt-12 lg:max-w-[calc(620px+100px*2)]`}
      >
        <PostComments slug={post.slug} />
      </div>

      {related.length === 0 ? null : (
        <section className={`${containerStyles.wide} pt-16 pb-20`}>
          <h2 className="mb-2.5 font-display text-[38px] leading-tight font-bold">
            {t('more', { name: name })}
          </h2>
          <div className="mb-2 h-[3px] border-t-2 border-b border-t-ink border-b-rule" />
          {related.map((item) => (
            <PostCompactItem key={item.id} post={item} />
          ))}
        </section>
      )}
    </article>
  )
}
