'use client'
import { useState } from 'react'
export function ShareButton({
  title,
  labels,
}: {
  title: string
  labels: { share: string; copied: string }
}) {
  const [copied, setCopied] = useState(false)
  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}`
    try {
      if (typeof navigator.share === 'function') await navigator.share({ title, url })
      else {
        await navigator.clipboard.writeText(url)
        setCopied(true)
      }
    } catch {}
  }
  return (
    <div>
      <button
        type="button"
        onClick={() => void share()}
        className="min-h-11 cursor-pointer font-bold text-teal underline underline-offset-4"
      >
        {labels.share}
      </button>
      <span role="status" className="ms-3 text-sm text-ink-meta">
        {copied ? labels.copied : ''}
      </span>
    </div>
  )
}
