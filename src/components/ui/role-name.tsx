'use client'

import { useTranslations } from 'next-intl'

import type { Role } from '@/config/permissions'

/** Role label and one-line description. One switch per key so i18n:check can see them all. */
export function useRoleText() {
  const t = useTranslations('adminCommon')
  return {
    label(role: Role): string {
      switch (role) {
        case 'admin':
          return t('roles.admin')
        case 'writer':
          return t('roles.writer')
        case 'user':
          return t('roles.user')
      }
    },
    description(role: Role): string {
      switch (role) {
        case 'admin':
          return t('roleDescriptions.admin')
        case 'writer':
          return t('roleDescriptions.writer')
        case 'user':
          return t('roleDescriptions.user')
      }
    },
  }
}

export function RoleName({ role }: { readonly role: Role }) {
  const text = useRoleText()
  return <>{text.label(role)}</>
}
