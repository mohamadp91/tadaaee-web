'use client'

import { createContext, use, useCallback, useMemo, useRef, useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

type ToastKind = 'success' | 'error'

interface ToastItem {
  readonly id: number
  readonly kind: ToastKind
  readonly message: string
}

interface ToastApi {
  readonly notify: (kind: ToastKind, message: string) => void
}

const ToastContext = createContext<ToastApi | null>(null)

const MAX_TOASTS = 3
const SUCCESS_MS = 5000

/** Success clears after 5 s; failure stays until dismissed (contract 15.3). */
export function ToasterProvider({
  children,
  regionLabel,
  dismissLabel,
}: {
  readonly children: ReactNode
  readonly regionLabel: string
  readonly dismissLabel: string
}) {
  const [toasts, setToasts] = useState<readonly ToastItem[]>([])
  const nextId = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback(
    (kind: ToastKind, message: string) => {
      const id = nextId.current++
      setToasts((current) => [...current, { id, kind, message }].slice(-MAX_TOASTS))
      if (kind === 'success') setTimeout(() => dismiss(id), SUCCESS_MS)
    },
    [dismiss],
  )

  const api = useMemo<ToastApi>(() => ({ notify }), [notify])

  return (
    <ToastContext value={api}>
      {children}
      <section
        aria-label={regionLabel}
        className="fixed start-4 end-4 bottom-4 z-50 flex flex-col gap-3 sm:start-auto sm:w-96"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.kind === 'error' ? 'alert' : 'status'}
            className={cn(
              'flex items-start justify-between gap-4 rounded-xs border bg-paper-raised p-4',
              toast.kind === 'error' ? 'border-brick-text' : 'border-teal',
            )}
          >
            <p>{toast.message}</p>
            {toast.kind === 'error' ? (
              <Button variant="secondary" onClick={() => dismiss(toast.id)}>
                {dismissLabel}
              </Button>
            ) : null}
          </div>
        ))}
      </section>
    </ToastContext>
  )
}

export function useToast(): ToastApi {
  const context = use(ToastContext)
  if (context === null) throw new Error('useToast must be used inside ToasterProvider')
  return context
}
