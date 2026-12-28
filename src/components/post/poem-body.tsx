import { SafeHtml } from '@/components/post/safe-html'
import styles from '@styles/prose/poem.module.css'
export function PoemBody({ html }: { html: string }) {
  return (
    <div className={styles.poem}>
      <div className={styles.column}>
        <SafeHtml html={html} />
        <span aria-hidden="true" className={styles.end} />
      </div>
    </div>
  )
}
