import { z } from 'zod'

import { vKey } from '@/lib/i18n/validation-message'

import { requiredText } from './primitives'

export const SITE_TITLE_MAX = 100
export const SITE_DESCRIPTION_MAX = 500
export const SITE_ABOUT_MAX = 10_000
export const SOCIAL_LINKS_MAX = 10

export const siteSettingsResponseSchema = z.object({
  title: z.string(),
  description: z.string(),
  about: z.string(),
  socialLinks: z.array(z.object({ platform: z.string(), url: z.string() })),
  hero: z.object({
    title: z.string(),
    subtitle: z.string(),
  }),
})

const socialLinkSchema = z.object({
  platform: requiredText(30),
  url: z
    .string({ error: vKey('required') })
    .trim()
    .max(2048, vKey('maxLength', { max: 2048 }))
    .pipe(z.url({ protocol: /^https$/, error: vKey('httpsUrl') })),
})

export const siteSettingsSchema = z.object({
  title: requiredText(SITE_TITLE_MAX),
  description: z
    .string()
    .trim()
    .max(SITE_DESCRIPTION_MAX, vKey('maxLength', { max: SITE_DESCRIPTION_MAX })),
  about: z
    .string()
    .trim()
    .max(SITE_ABOUT_MAX, vKey('maxLength', { max: SITE_ABOUT_MAX })),
  socialLinks: z.array(socialLinkSchema).max(SOCIAL_LINKS_MAX),
})
