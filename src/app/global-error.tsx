'use client'

import { useEffect } from 'react'

import errors from '@messages/fa/errors.json'
import '@styles/globals.css'

import { Button } from '@/components/ui/button'

import { reportClientError } from '@/lib/logger/client-reporter'

import { fontVariables } from './fonts'

/**
 * Replaces the root layout when it fails, so it cannot use the i18n provider. It reads the same
 * JSON catalog directly, so the text still lives in messages/fa and not in code.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    reportClientError({
      kind: 'boundary',
      message: error.message,
      stack: error.stack,
      digest: error.digest,
    })
  }, [error])

  return (
    <html lang="fa" dir="rtl" className={fontVariables}>
      <body>
        <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-start justify-center gap-6 px-6 py-16">
          <h1 className="text-5xl">{errors.page.errorTitle}</h1>
          <p className="text-ink-2">{errors.page.errorBody}</p>
          <Button onClick={reset}>{errors.page.retry}</Button>
        </main>
      </body>
    </html>
  )
}
