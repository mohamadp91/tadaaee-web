'use client'

import { useEffect } from 'react'

import { reportClientError } from '@/lib/logger/client-reporter'

/** Mounted once in the root layout. Renders nothing; reports uncaught errors and rejections. */
export function ClientErrorReporter() {
  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      reportClientError({
        kind: 'error',
        message: event.message,
        stack: event.error instanceof Error ? event.error.stack : undefined,
      })
    }
    const onRejection = (event: PromiseRejectionEvent) => {
      const reason: unknown = event.reason
      reportClientError({
        kind: 'unhandledrejection',
        message: reason instanceof Error ? reason.message : String(reason),
        stack: reason instanceof Error ? reason.stack : undefined,
      })
    }
    window.addEventListener('error', onError)
    window.addEventListener('unhandledrejection', onRejection)
    return () => {
      window.removeEventListener('error', onError)
      window.removeEventListener('unhandledrejection', onRejection)
    }
  }, [])

  return null
}
