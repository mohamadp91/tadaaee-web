import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { SettingsPanel } from '@/features/settings'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('adminSettings')
  return { title: t('title') }
}

export default function SettingsPage() {
  return <SettingsPanel />
}
