import 'server-only'

import type { SiteSettings } from '@/schemas/settings.schema'

export const SETTINGS: SiteSettings = {
  hero: { image: null, title: null, subtitle: null },
  contact: {
    email: 'contact@tadaee.test',
    phone: '۰۲۱ ۰۰۰۰ ۰۰۰۰',
    socials: {
      telegram: 'https://t.me/tadaee_test',
      instagram: 'https://instagram.com/tadaee_test',
      eitaa: 'https://eitaa.com/tadaee_test',
    },
  },
  seoDefaults: { title: null, description: null },
  defaultCovers: {},
  roshna: { likes: 128 },
}
