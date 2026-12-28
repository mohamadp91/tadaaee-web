'use client'

import { useTranslations } from 'next-intl'
import type { FieldError } from 'react-hook-form'

import { isValidationKey, parseVKey } from '@/lib/i18n/validation-message'

/**
 * Text for a field error. Errors from the browser-side resolver carry validation keys and are
 * translated here; errors applied from a server action (type "server") are already text.
 */
export function useFieldText() {
  const t = useTranslations('validation')
  return (error: FieldError | undefined): string | undefined => {
    if (error?.message === undefined) return undefined
    if (error.type === 'server') return error.message
    const parsed = parseVKey(error.message)
    if (parsed !== null && isValidationKey(parsed.key)) {
      return t(/* i18n-dynamic */ parsed.key, parsed.params)
    }
    return t('invalid')
  }
}
