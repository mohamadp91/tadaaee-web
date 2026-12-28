import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { UsersPanel } from '@/features/users'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('adminUsers')
  return { title: t('title') }
}

export default function UsersPage() {
  return <UsersPanel />
}
