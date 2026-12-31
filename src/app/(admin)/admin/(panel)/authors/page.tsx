import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { AuthorsPanel } from '@/features/editorial'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('adminAuthors')
  return { title: t('title') }
}

export default async function AuthorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  return <AuthorsPanel searchParams={await searchParams} />
}
