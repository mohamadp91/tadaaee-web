import { cn } from '@/lib/cn'
import styles from '@styles/components/kicker.module.css'

/** Post type label: the literary name in bold, the plain name in parentheses (contract 6.1). */
export function Kicker({
  name,
  secondary,
  className,
}: {
  name: string
  secondary: string
  className?: string
}) {
  return (
    <p className={cn(styles.kicker, className)}>
      {name}
      {secondary === '' ? null : (
        <>
          {' '}
          <span className={styles.secondary}>({secondary})</span>
        </>
      )}
    </p>
  )
}
