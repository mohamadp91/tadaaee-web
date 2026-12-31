import Link from 'next/link'
import { cn } from '@/lib/cn'
import { getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'
import { Kicker } from '@/components/ui/kicker'
import { PostCover } from '@/components/ui/post-cover'
import { RatingDots } from '@/components/ui/rating'
import { routes } from '@/config/routes'
import { formatJalali } from '@/lib/format/date'
import { formatNumber, formatRating } from '@/lib/format/number'
import { displayName } from '@/lib/format/name'
import type { PostListItem as Post } from '@/schemas/post.schema'
import styles from '@styles/components/post-item.module.css'
export async function PostListItem({
  post,
  headingLevel = 2,
  snippet,
  size = 'default',
}: {
  post: Post
  headingLevel?: 2 | 3
  snippet?: ReactNode
  size?: 'default' | 'feature' | 'small'
}) {
  const [tt, common, media] = await Promise.all([
    getTranslations('postTypes'),
    getTranslations('common'),
    getTranslations('media'),
  ])
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const href = routes.post(post.type, post.slug)
  const typeName = tt(`${post.type}.name`)
  const kinds = post.mediaKinds.map((k) => media(`kinds.${k}`)).join(' · ')
  return (
    <article
      className={cn(
        styles.item,
        size === 'feature' && styles.feature,
        size === 'small' && styles.small,
      )}
    >
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
        <PostCover media={post.cover} typeName={typeName} alt="" className="aspect-[4/3]" />
      </Link>
      <div className="flex flex-col gap-2">
        <Kicker name={typeName} secondary={tt(`${post.type}.secondary`)} />
        <Heading className={styles.title}>
          <Link href={href}>{post.title}</Link>
        </Heading>
        {(snippet ?? post.subtitle ?? post.excerpt) && (
          <p className={styles.excerpt}>{snippet ?? post.subtitle ?? post.excerpt}</p>
        )}
        <p className={styles.meta}>
          <span>{post.contentAuthor ?? displayName(post.author)}</span>
          <span aria-hidden="true" className={styles.sep}>
            ·
          </span>
          <time dateTime={post.publishedAt}>{formatJalali(post.publishedAt)}</time>
          {post.ratingCount > 0 && (
            <>
              <span aria-hidden="true" className={styles.sep}>
                ·
              </span>
              <RatingDots
                average={post.ratingAverage}
                label={common('ratingLabel', { rating: formatRating(post.ratingAverage), max: 5 })}
              />
              <span>
                {common('ratingSummary', {
                  rating: formatRating(post.ratingAverage),
                  count: post.ratingCount,
                })}
              </span>
            </>
          )}
          {kinds !== '' && (
            <>
              <span aria-hidden="true" className={styles.sep}>
                ·
              </span>
              <span>{media('label', { kinds })}</span>
            </>
          )}
        </p>
      </div>
    </article>
  )
}
export const countText = (count: number): string => formatNumber(count)
