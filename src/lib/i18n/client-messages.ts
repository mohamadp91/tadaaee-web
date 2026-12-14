import 'server-only'

import { getMessages } from 'next-intl/server'

import type { Namespace } from '@/i18n/namespaces'

/**
 * The messages a Client Component tree may use, and nothing else, so admin strings never ship to
 * public pages and the other way round. Pass the result to NextIntlClientProvider's `messages`.
 */
export async function pickClientMessages(namespaces: readonly Namespace[]) {
  const all = (await getMessages()) as unknown as Record<Namespace, unknown>
  return Object.fromEntries(namespaces.map((namespace) => [namespace, all[namespace]]))
}
