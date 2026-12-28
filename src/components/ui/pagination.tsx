import Link from 'next/link'
import { buttonClassName } from '@/components/ui/button'

/** Cursor pagination: next page and an optional link back to the first. */
export function Pagination({
  nextHref,
  firstHref,
  labels,
}: {
  nextHref: string | null
  firstHref: string | null
  labels: { next: string; first: string; nav: string }
}) {
  if (nextHref === null && firstHref === null) return null
  return (
    <nav aria-label={labels.nav} className="mt-10 flex flex-wrap items-center gap-4">
      {firstHref === null ? null : (
        <Link href={firstHref} className={buttonClassName('secondary')} rel="first">
          {labels.first}
        </Link>
      )}
      {nextHref === null ? null : (
        <Link href={nextHref} className={buttonClassName('primary')} rel="next">
          {labels.next}
        </Link>
      )}
    </nav>
  )
}
