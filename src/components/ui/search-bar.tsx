import { cn } from '@/lib/cn'

const SIZES = {
  xl: 'h-[72px] text-3xl sm:text-[40px]',
  large: 'h-[68px] text-2xl sm:text-[30px]',
  medium: 'h-[52px] text-xl',
} as const

/** A plain GET form: works without JavaScript. */
export function SearchBar({
  action,
  label,
  submitLabel,
  defaultValue,
  size = 'large',
}: {
  readonly action: string
  readonly label: string
  readonly submitLabel: string
  readonly defaultValue?: string | undefined
  readonly size?: keyof typeof SIZES
}) {
  return (
    <form method="get" action={action} role="search" className="flex gap-3">
      <label className="sr-only" htmlFor={`search-${size}`}>
        {label}
      </label>
      <input
        id={`search-${size}`}
        name="q"
        type="search"
        defaultValue={defaultValue}
        autoComplete="off"
        className={cn(
          'min-w-0 flex-1 border-0 border-b-2 border-ink bg-transparent px-1 text-ink',
          SIZES[size],
        )}
      />
      <button
        type="submit"
        className={cn(
          'rounded-xs bg-teal px-6 font-bold text-paper hover:bg-teal-deep',
          SIZES[size].split(' ')[0],
        )}
      >
        {submitLabel}
      </button>
    </form>
  )
}
