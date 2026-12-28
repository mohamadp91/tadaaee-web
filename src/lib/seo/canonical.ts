import 'server-only'

import { env } from '@/config/env'

export function absoluteUrl(path: string): string {
  const url = new URL(path, env.SITE_URL).toString()
  return path === '/' ? url : url.replace(/\/$/, '')
}
