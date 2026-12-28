import { siteConfig } from '@/config/site'
import styles from '@styles/layouts/rail.module.css'

/** Decorative Latin domain label on the left edge, xl and up, public pages only. */
export function DomainRail() {
  return (
    <div aria-hidden="true" className={styles.rail}>
      <span className={styles.label}>{siteConfig.domainLabel}</span>
    </div>
  )
}
