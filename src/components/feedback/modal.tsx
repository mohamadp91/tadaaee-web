'use client'

import { useEffect, useRef, type ReactNode } from 'react'

import { cn } from '@/lib/cn'
import styles from '@styles/components/dialog.module.css'

interface ModalProps {
  readonly open: boolean
  readonly onClose: () => void
  readonly labelledBy: string
  readonly id?: string
  readonly variant?: 'card' | 'wide' | 'sheet'
  readonly children: ReactNode
}

/**
 * The native <dialog> with showModal(): focus trap, Esc, inert background, and focus returns to
 * the opener (contract 13.9). Children are mounted only while open, so forms start fresh.
 */
export function Modal({ open, onClose, labelledBy, id, variant = 'card', children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog === null) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      id={id}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself, not on its body.
        if (variant !== 'sheet' && event.target === event.currentTarget) onClose()
      }}
      className={cn(
        styles.dialog,
        variant === 'wide' && styles.wide,
        variant === 'sheet' && styles.sheet,
      )}
    >
      {open ? <div className={styles.body}>{children}</div> : null}
    </dialog>
  )
}
