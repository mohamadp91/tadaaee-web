'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import CloseIcon from '@/assets/icons/close.svg'
interface Shown {
  readonly src: string
  readonly alt: string
  readonly caption: string
  readonly width: number
  readonly height: number
}
export function ImageLightbox({
  children,
  labels,
}: {
  children: ReactNode
  labels: { open: string; close: string }
}) {
  const rootRef = useRef<HTMLDivElement>(null),
    dialogRef = useRef<HTMLDialogElement>(null)
  const [shown, setShown] = useState<Shown | null>(null)
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    for (const img of root.querySelectorAll('img')) {
      img.tabIndex = 0
      img.setAttribute('role', 'button')
      img.setAttribute('aria-label', img.alt === '' ? labels.open : `${labels.open}: ${img.alt}`)
    }
    const open = (img: HTMLImageElement) => {
      setShown({
        src: img.currentSrc || img.src,
        alt: img.alt,
        caption: img.closest('figure')?.querySelector('figcaption')?.textContent ?? '',
        width: img.naturalWidth,
        height: img.naturalHeight,
      })
      dialogRef.current?.showModal()
    }
    const click = (event: MouseEvent) => {
      if (event.target instanceof HTMLImageElement) open(event.target)
    }
    const key = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLImageElement &&
        (event.key === 'Enter' || event.key === ' ')
      ) {
        event.preventDefault()
        open(event.target)
      }
    }
    root.addEventListener('click', click)
    root.addEventListener('keydown', key)
    return () => {
      root.removeEventListener('click', click)
      root.removeEventListener('keydown', key)
    }
  }, [labels.open])
  return (
    <>
      <div ref={rootRef}>{children}</div>
      <dialog
        ref={dialogRef}
        aria-label={shown?.alt || labels.open}
        onClose={() => setShown(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close()
        }}
        className="m-auto max-h-[92dvh] w-[min(92vw,1200px)] bg-paper p-4 backdrop:bg-ink/60"
      >
        <button
          type="button"
          aria-label={labels.close}
          onClick={() => dialogRef.current?.close()}
          className="mb-2 inline-flex size-11 items-center justify-center"
        >
          <CloseIcon aria-hidden="true" className="size-6" />
        </button>
        {shown && (
          <figure>
            <Image
              src={shown.src}
              alt={shown.alt}
              width={shown.width}
              height={shown.height}
              unoptimized
              className="mx-auto max-h-[72dvh] w-auto max-w-full"
            />
            {shown.caption && (
              <figcaption className="mt-3 text-center text-ink-meta">{shown.caption}</figcaption>
            )}
          </figure>
        )}
      </dialog>
    </>
  )
}
