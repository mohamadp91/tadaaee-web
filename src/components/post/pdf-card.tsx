import { getTranslations } from 'next-intl/server'
import { buttonClassName } from '@/components/ui/button'
import { bytesToMegabytes, formatDecimal } from '@/lib/format/number'
import type { Media } from '@/schemas/media.schema'
export async function PdfCard({ media }: { media: Media }) {
  const [t, common] = await Promise.all([getTranslations('media'), getTranslations('common')])
  return (
    <div className="flex flex-col gap-4 border border-rule bg-paper-raised p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-bold text-teal">{t('pdf.title')}</p>
        {media.title && <p className="font-display text-2xl font-bold">{media.title}</p>}
        <p className="text-sm text-ink-meta">
          {t('pdf.meta', {
            pages: media.pages ?? 0,
            size: formatDecimal(bytesToMegabytes(media.sizeBytes)),
          })}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <a
          href={media.url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClassName('secondary')}
        >
          {t('pdf.view')}
          <span className="sr-only"> {common('externalLink')}</span>
        </a>
        <a href={media.downloadUrl ?? media.url} download className={buttonClassName('primary')}>
          {t('pdf.download')}
        </a>
      </div>
    </div>
  )
}
