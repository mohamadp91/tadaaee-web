import { NextIntlClientProvider } from 'next-intl'
import { getTranslations } from 'next-intl/server'

import { fetchApprovedComments } from '@/lib/api/endpoints/community'
import { pickClientMessages } from '@/lib/i18n/client-messages'
import { logger } from '@/lib/logger/server-logger'
import { rethrowFrameworkErrors } from '@/lib/next-compat'

import { CommentForm } from './comment-form'
import { CommentList } from './comment-list'

/** Approved comments and the combined review form. A failure here never takes the article down. */
export async function PostComments({ slug }: { readonly slug: string }) {
  const t = await getTranslations('reviews')

  let comments: Awaited<ReturnType<typeof fetchApprovedComments>>
  let messages: Awaited<ReturnType<typeof pickClientMessages>>

  try {
    ;[comments, messages] = await Promise.all([
      fetchApprovedComments(slug, undefined),
      pickClientMessages(['reviews', 'validation']),
    ])
  } catch (error) {
    rethrowFrameworkErrors(error)
    logger.warn('Comments unavailable', { slug, err: error })

    return <p className="text-ink-2">{t('unavailable')}</p>
  }

  return (
    <NextIntlClientProvider messages={messages}>
      <CommentList slug={slug} initial={comments.items} nextCursor={comments.nextCursor} />
      <CommentForm slug={slug} />
    </NextIntlClientProvider>
  )
}
