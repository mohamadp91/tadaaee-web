import { ImageLightbox } from '@/components/post/image-lightbox'
import { SafeHtml } from '@/components/post/safe-html'
import styles from '@styles/prose/article.module.css'
export function ArticleBody({
  html,
  labels,
}: {
  html: string
  labels: { open: string; close: string }
}) {
  return (
    <ImageLightbox labels={labels}>
      <SafeHtml html={html} className={styles.article} />
    </ImageLightbox>
  )
}
