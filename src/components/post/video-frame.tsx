'use client'
import { useState } from 'react'
import Image from 'next/image'
import PlayIcon from '@/assets/icons/play.svg'
export function VideoFrame({
  src,
  poster,
  title,
  meta,
  labels,
}: {
  src: string
  poster: string | null | undefined
  title: string
  meta: string
  labels: { play: string; error: string }
}) {
  const [started, setStarted] = useState(false),
    [failed, setFailed] = useState(false)
  if (started)
    return (
      <div>
        <video
          src={src}
          poster={poster ?? undefined}
          controls
          autoPlay
          playsInline
          preload="metadata"
          onError={() => setFailed(true)}
          className="aspect-video w-full bg-ink"
        />
        {failed && (
          <p role="alert" className="mt-2 text-brick-text">
            {labels.error}
          </p>
        )}
      </div>
    )
  return (
    <button
      type="button"
      onClick={() => setStarted(true)}
      aria-label={`${labels.play}: ${title}`}
      className="relative block aspect-video w-full cursor-pointer overflow-hidden bg-ink text-paper"
    >
      {poster && (
        <Image
          src={poster}
          alt=""
          fill
          unoptimized
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover opacity-80"
        />
      )}
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="inline-flex size-16 items-center justify-center rounded-full bg-gold text-ink">
          <PlayIcon aria-hidden="true" className="size-8" />
        </span>
      </span>
      <span className="absolute inset-x-0 bottom-0 bg-ink/70 px-4 py-2 text-start text-sm">
        {meta}
      </span>
    </button>
  )
}
