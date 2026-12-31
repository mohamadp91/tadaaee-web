import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { TaxonomyPanel } from '@/features/editorial'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('adminTaxonomy')
  return { title: t('title') }
}

export default function TaxonomyPage() {
  return <TaxonomyPanel />
}
