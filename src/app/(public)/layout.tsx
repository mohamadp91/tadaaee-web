import type { ReactNode } from 'react'

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main-content" className="mx-auto w-full max-w-6xl px-6 py-12">
      {children}
    </main>
  )
}
