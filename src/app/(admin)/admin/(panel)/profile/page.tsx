import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { ProfilePanel } from '@/features/profile'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('adminProfile')
  return { title: t('title') }
}

export default function ProfilePage() {
  return <ProfilePanel />
}
