'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useId } from 'react'

import { Modal } from '@/components/feedback/modal'
import { Button } from '@/components/ui/button'
import type { AdminNavKey } from '@/config/permissions'
import { cn } from '@/lib/cn'

import { useAdminStore } from './admin-store-provider'

interface AdminNavProps {
  readonly items: readonly { readonly key: AdminNavKey; readonly href: string }[]
}

const linkClass = cn(
  'inline-flex min-h-11 items-center border-b-2 border-transparent font-bold text-ink',
  'hover:border-gold aria-[current=page]:border-teal',
)

/** Links from md up; below md a button opens the same list in a full-screen dialog. */
export function AdminNav({ items }: AdminNavProps) {
  const t = useTranslations('adminCommon')
  const pathname = usePathname()
  const menuOpen = useAdminStore((state) => state.ui.menuOpen)
  const setMenuOpen = useAdminStore((state) => state.setMenuOpen)
  const sheetId = useId()
  const titleId = useId()

  // The menu closes on route change.
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname, setMenuOpen])

  if (items.length === 0) return null

  const label = (key: AdminNavKey): string => {
    switch (key) {
      case 'posts':
        return t('nav.posts')
      case 'reviews':
        return t('nav.reviews')
      case 'authors':
        return t('nav.authors')
      case 'taxonomy':
        return t('nav.taxonomy')
      case 'users':
        return t('nav.users')
      case 'settings':
        return t('nav.settings')
      case 'profile':
        return t('nav.profile')
    }
  }
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <>
      <nav aria-label={t('nav.label')} className="hidden md:block">
        <ul className="flex gap-6">
          {items.map((item) => (
            <li key={item.key}>
              <Link
                href={item.href}
                aria-current={isCurrent(item.href) ? 'page' : undefined}
                className={linkClass}
              >
                {label(item.key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Button
        variant="secondary"
        className="md:hidden"
        aria-expanded={menuOpen}
        aria-controls={sheetId}
        onClick={() => setMenuOpen(true)}
      >
        {t('nav.openMenu')}
      </Button>

      <Modal
        id={sheetId}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        labelledBy={titleId}
        variant="sheet"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-2xl">
            {t('nav.label')}
          </h2>
          <Button variant="secondary" onClick={() => setMenuOpen(false)}>
            {t('nav.closeMenu')}
          </Button>
        </div>
        <nav aria-label={t('nav.label')}>
          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={isCurrent(item.href) ? 'page' : undefined}
                  className={cn(linkClass, 'text-xl')}
                >
                  {label(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Modal>
    </>
  )
}
