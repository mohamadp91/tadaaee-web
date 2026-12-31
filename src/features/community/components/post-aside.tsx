import type { ReactNode } from 'react'
import { getTranslations } from 'next-intl/server'

import { RatingDots } from '@/components/ui/rating'
import { fetchPublicRating } from '@/lib/api/endpoints/community'
import { formatRating } from '@/lib/format/number'
import { rethrowFrameworkErrors } from '@/lib/next-compat'

/** Sticky side column: the readers' rating, a link to the form, and a slot for sharing. */
export async function PostAside({
  slug,
  share,
}: {
  readonly slug: string
  readonly share: ReactNode
}) {
  const [t, common] = await Promise.all([getTranslations('reviews'), getTranslations('common')])
  let rating: { average: number; count: number } | null = null
  try {
    const { average, count } = await fetchPublicRating(slug)
    rating = { average, count }
  } catch (error) {
    rethrowFrameworkErrors(error)
  }

  return (
    <div className="border-t-2 border-ink pt-3.5">
      <p className="font-bold text-teal">{t('aside.title')}</p>
      {rating === null || rating.count === 0 ? (
        <p className="text-ink-2">{t('aside.none')}</p>
      ) : (
        <>
          <p className="font-display text-[54px] leading-[1.1] font-bold">
            {formatRating(rating.average)}
          </p>
          <p className="flex items-center gap-2">
            <RatingDots
              average={rating.average}
              label={common('ratingLabel', { rating: formatRating(rating.average), max: 5 })}
            />
            <span>{t('aside.count', { count: rating.count })}</span>
          </p>
        </>
      )}
      <p className="mt-3.5">
        <a href="#review-form" className="font-bold text-teal underline underline-offset-4">
          {t('aside.give')}
        </a>
      </p>
      <div className="mt-2.5">{share}</div>
    </div>
  )
}
