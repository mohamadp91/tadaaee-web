import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { PostsPanel } from '@/features/editorial'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('adminPosts')
  return { title: t('title') }
}

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  return <PostsPanel searchParams={await searchParams} />
}
