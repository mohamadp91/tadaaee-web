import { getTranslations } from 'next-intl/server'
import { RatingDots } from '@/components/ui/rating'
import { formatJalali } from '@/lib/format/date'
import { formatRating } from '@/lib/format/number'
import type { PublicReview } from '@/schemas/post.schema'
export async function ReviewList({ reviews }: { reviews: readonly PublicReview[] }) {
  const [t, common] = await Promise.all([getTranslations('reviews'), getTranslations('common')])
  return (
    <section aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="text-3xl">
        {t('count', { count: reviews.length })}
      </h2>
      {!reviews.length ? (
        <p className="mt-4 text-ink-meta">{t('empty')}</p>
      ) : (
        <ul className="mt-4">
          {reviews.map((r) => (
            <li key={r.id} className="border-t border-rule py-4">
              <p className="flex flex-wrap items-center gap-x-3 text-[15px] text-ink-meta">
                <span className="font-bold text-ink">{r.name ?? t('anonymous')}</span>
                <time dateTime={r.createdAt}>{formatJalali(r.createdAt)}</time>
                <RatingDots
                  average={r.rating}
                  label={common('ratingLabel', { rating: formatRating(r.rating), max: 5 })}
                />
                <span>{formatRating(r.rating)}</span>
              </p>
              <p className="mt-2">{r.text}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
