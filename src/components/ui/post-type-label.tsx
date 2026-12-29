'use client'

import { useTranslations } from 'next-intl'

import type { PostType } from '@/config/post-types'
import { joinPostTypeNames } from '@/lib/i18n/post-type-label'

/** «راوی (داستان)» for a post type key. */
export function usePostTypeLabel() {
  const t = useTranslations('postTypes')
  return (type: PostType): string =>
    joinPostTypeNames(
      t(/* i18n-dynamic */ `${type}.name`),
      t(/* i18n-dynamic */ `${type}.secondary`),
    )
}
