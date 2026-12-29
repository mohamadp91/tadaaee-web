import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { PostEditorPanel } from '@/features/editorial'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('adminEditor')
  return { title: t('editTitle') }
}

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <PostEditorPanel id={id} />
}
