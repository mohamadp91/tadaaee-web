import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { ReviewsPanel } from '@/features/community'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('adminReviews')
  return { title: t('title') }
}

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  return <ReviewsPanel searchParams={await searchParams} />
}
