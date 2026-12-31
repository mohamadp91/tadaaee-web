import Image from 'next/image'
import { cn } from '@/lib/cn'
import type { Media } from '@/schemas/media.schema'

/** A post picture, or a quiet teal type cover when it has none. */
export function PostCover({
  media,
  typeName,
  alt,
  className,
  priority = false,
}: {
  media: Media | null | undefined
  typeName: string
  alt: string
  className?: string
  priority?: boolean
}) {
  if (media?.kind === 'image')
    return (
      <Image
        src={media.url}
        alt={media.alt ?? alt}
        width={media.width ?? 1200}
        height={media.height ?? 630}
        unoptimized
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className={cn('h-auto w-full object-cover', className)}
      />
    )
  return (
    <div
      aria-hidden="true"
      className={cn(
        '@container relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden border border-rule bg-teal font-display font-bold text-paper',
        className,
      )}
    >
      <span className="text-[28cqw] leading-none">{typeName}</span>
      <span className="absolute end-[5cqw] top-[5cqw] size-[5cqw] rounded-full bg-gold" />
    </div>
  )
}
