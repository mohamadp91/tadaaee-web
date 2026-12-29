'use client'

import { useTranslations } from 'next-intl'

import type { PostStatus } from '@/types/editorial'

export function PostStatusName({ status }: { readonly status: PostStatus }) {
  const t = useTranslations('adminPosts')
  switch (status) {
    case 'draft':
      return <>{t('status.draft')}</>
    case 'published':
      return <>{t('status.published')}</>
    case 'archived':
      return <>{t('status.archived')}</>
  }
}
