import 'server-only'

import { revalidatePath, revalidateTag, updateTag } from 'next/cache'
import { redirect, unstable_rethrow } from 'next/navigation'

/**
 * The one module that touches Next.js APIs whose names or signatures change between versions
 * (contract section 3). Verified against the bundled Next 16 docs: revalidateTag needs a profile,
 * updateTag is Server-Action-only, unstable_rethrow lives in next/navigation.
 */

/** Call first in every catch block: lets redirect(), notFound() and friends propagate untouched. */
export function rethrowFrameworkErrors(error: unknown): void {
  unstable_rethrow(error)
}

/** In a Server Action: expire tags now so the person who saved sees their change (read-your-writes). */
export function expireTagsNow(tags: readonly string[]): void {
  for (const tag of new Set(tags)) updateTag(tag)
}

/** In a webhook or route handler: mark tags stale; visitors get fresh data as pages are requested. */
export function revalidateTagsStale(tags: readonly string[]): void {
  for (const tag of new Set(tags)) revalidateTag(tag, 'max')
}

export function revalidatePaths(paths: readonly string[]): void {
  for (const path of new Set(paths)) revalidatePath(path)
}

export function redirectTo(path: string): never {
  redirect(path)
}
