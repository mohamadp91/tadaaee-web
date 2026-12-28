import { cn } from '@/lib/cn'
import styles from '@styles/components/rule.module.css'

export function DoubleRule({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn(styles.double, className)} />
}
