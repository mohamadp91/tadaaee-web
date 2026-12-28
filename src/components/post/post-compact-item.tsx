import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { Kicker } from '@/components/ui/kicker'
import { routes } from '@/config/routes'
import { formatJalali } from '@/lib/format/date'
import { formatRating } from '@/lib/format/number'
import { displayName } from '@/lib/format/name'
import type { PostListItem } from '@/schemas/post.schema'
import styles from '@styles/components/post-item.module.css'
export async function PostCompactItem({
  post,
  showRating = false,
}: {
  post: PostListItem
  showRating?: boolean
}) {
  const [tt, common] = await Promise.all([getTranslations('postTypes'), getTranslations('common')])
  return (
    <article className="border-t border-rule py-4">
      <Kicker name={tt(`${post.type}.name`)} secondary={tt(`${post.type}.secondary`)} />
      <h3 className="font-display text-3xl leading-tight font-bold">
        <Link href={routes.post(post.type, post.slug)} className="hover:text-teal hover:underline">
          {post.title}
        </Link>
      </h3>
      <p className={styles.meta}>
        <span>{post.contentAuthor ?? displayName(post.author)}</span>
        <span aria-hidden="true" className={styles.sep}>
          ·
        </span>
        {showRating && post.ratingCount > 0 ? (
          <span>
            {common('ratingSummary', {
              rating: formatRating(post.ratingAverage),
              count: post.ratingCount,
            })}
          </span>
        ) : (
          <time dateTime={post.publishedAt}>{formatJalali(post.publishedAt)}</time>
        )}
      </p>
    </article>
  )
}
