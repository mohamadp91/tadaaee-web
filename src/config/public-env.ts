/**
 * The only variables that may reach the browser. They must be referenced literally so Next.js
 * can inline them at build time. The backend URL is never public. Validation (and the rule that
 * they equal their server counterparts) lives in env.schema.ts.
 */
export const publicEnv = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
  cdnOrigin: process.env.NEXT_PUBLIC_CDN_ORIGIN,
} as const
