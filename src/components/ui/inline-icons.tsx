import ArrowForward from '@/assets/icons/arrow-forward.svg'
import External from '@/assets/icons/external.svg'

/** Small decorative icons for inline use in pages. */
export function InlineArrow({ className = 'size-4' }: { className?: string }) {
  return <ArrowForward aria-hidden="true" className={`${className} rtl:-scale-x-100`} />
}
export function InlineExternal({ className = 'size-5' }: { className?: string }) {
  return <External aria-hidden="true" className={className} />
}
