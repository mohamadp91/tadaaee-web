import { cn } from '@/lib/cn'
import styles from '@styles/components/rating.module.css'

/** Five gold dots, filled to the nearest whole point. The full value is in the accessible label. */
export function RatingDots({ average, label }: { average: number; label: string }) {
  return (
    <span className={styles.dots} role="img" aria-label={label}>
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className={cn(styles.dot, index < Math.round(average) && styles.on)} />
      ))}
    </span>
  )
}
