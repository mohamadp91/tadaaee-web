import { NextIntlClientProvider } from 'next-intl'
import { getTranslations } from 'next-intl/server'

import { formatDate } from '@/lib/format/date'
import { pickClientMessages } from '@/lib/i18n/client-messages'

/** Approved comments and the combined review form. A failure here never takes the article down. */
export async function CommentList({
  initial,
}: {
  readonly slug: string
  readonly initial: readonly {
    id: string
    authorName: string
    createdAt: string
    body: string
  }[]
  readonly nextCursor: string | null
}) {
  const t = await getTranslations('reviews')
  const messages = await pickClientMessages(['reviews', 'validation'])

  return (
    <NextIntlClientProvider messages={messages}>
      <div className="flex flex-col">
        <h2 className="mb-2.5 font-display text-[38px] leading-tight font-bold">
          {t('comments.title')}
        </h2>
        <div className="h-[3px] border-t-2 border-b border-t-ink border-b-rule" />

        {initial.length === 0 ? (
          <p className="py-4 text-ink-2">{t('comments.empty')}</p>
        ) : (
          <ol>
            {initial.map((comment) => (
              <li key={comment.id} className="border-b border-rule py-4">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <strong className="text-[19px]">{comment.authorName}</strong>
                  <time dateTime={comment.createdAt} className="text-[15px] text-ink-meta">
                    · {formatDate(comment.createdAt)}
                  </time>
                </p>
                <p className="mt-1.5 text-[19px] leading-[1.9] whitespace-pre-line">
                  {comment.body}
                </p>
              </li>
            ))}
          </ol>
        )}
        {/* the error alert and "more" button stay as they were */}
      </div>
    </NextIntlClientProvider>
  )
}
