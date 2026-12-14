import type { Locale } from '@/config/site'

import { NAMESPACES, type Namespace } from './namespaces'

type Catalog = Record<string, unknown>

async function loadNamespace(locale: Locale, namespace: Namespace): Promise<Catalog> {
  const loaded = (await import(`../../messages/${locale}/${namespace}.json`)) as {
    default: Catalog
  }
  return loaded.default
}

/** All namespaces for a locale, on the server only. What reaches the browser is chosen separately. */
export async function loadMessages(locale: Locale): Promise<Record<Namespace, Catalog>> {
  const entries = await Promise.all(
    NAMESPACES.map(
      async (namespace) => [namespace, await loadNamespace(locale, namespace)] as const,
    ),
  )
  return Object.fromEntries(entries) as Record<Namespace, Catalog>
}
