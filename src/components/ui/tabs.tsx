import Link from 'next/link'
import { cn } from '@/lib/cn'
import styles from '@styles/components/tabs.module.css'

export interface TabItem {
  readonly key: string
  readonly label: string
  readonly href: string
  readonly current: boolean
}

/** Filter or sort choices as plain links, so they work without JavaScript and can be shared. */
export function Tabs({ items, label }: { items: readonly TabItem[]; label: string }) {
  return (
    <nav aria-label={label}>
      <ul className={styles.tabs}>
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={item.current ? 'true' : undefined}
              className={cn(styles.tab, item.current && styles.current)}
              scroll={false}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
