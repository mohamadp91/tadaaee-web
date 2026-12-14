import type common from '@messages/fa/common.json'
import type errors from '@messages/fa/errors.json'
import type postTypes from '@messages/fa/postTypes.json'
import type validation from '@messages/fa/validation.json'

/** Makes every translation key type-checked: a typo or a deleted key fails `npm run typecheck`. */
declare module 'next-intl' {
  interface AppConfig {
    Locale: 'fa'
    Messages: {
      common: typeof common
      errors: typeof errors
      validation: typeof validation
      postTypes: typeof postTypes
    }
  }
}
