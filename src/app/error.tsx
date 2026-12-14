'use client'

import { useEffect } from 'react'

import errors from '@messages/fa/errors.json'

import { reportClientError } from '@/lib/logger/client-reporter'
import { ArrowLink } from '@/components/ui/arrow-link'
import { Button } from '@/components/ui/button'
import { routes } from '@/config/routes'

/** Route-level error boundary. The server already logged the error through onRequestError. */
export default function ErrorPage({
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
    <main
      id="main-content"
      className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-start justify-center gap-6 px-6 py-16"
    >
      <h1 className="text-5xl">{errors.page.errorTitle}</h1>
      <p className="text-ink-2">{errors.page.errorBody}</p>
      <div className="flex flex-wrap gap-4">
        <Button onClick={reset}>{errors.page.retry}</Button>
        <ArrowLink href={routes.home()}>{errors.page.home}</ArrowLink>
      </div>
    </main>
  )
}
