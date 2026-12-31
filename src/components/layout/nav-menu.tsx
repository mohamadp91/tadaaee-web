'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react'
import ChevronDown from '@/assets/icons/chevron-down.svg'
import CloseIcon from '@/assets/icons/close.svg'
import MenuIcon from '@/assets/icons/menu.svg'
import { cn } from '@/lib/cn'
import { routes } from '@/config/routes'
import { siteConfig } from '@/config/site'
import styles from '@styles/layouts/masthead.module.css'
export interface NavTypeItem {
  readonly key: string
  readonly name: string
  readonly secondary: string
  readonly description: string
  readonly countText: string | null
  readonly href: string
  readonly pinned: boolean
}
export interface NavLabels {
  readonly sections: string
  readonly sectionsHint: string
  readonly pinned: string
  readonly allPosts: string
  readonly openMenu: string
  readonly closeMenu: string
  readonly about: string
  readonly search: string
  readonly author: string
  readonly roshna: string
  readonly moreLinks: string
  readonly primary: string
}
const isCurrent = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
export function NavLink({
  href,
  currentClassName,
  className,
  ...props
}: ComponentPropsWithoutRef<typeof Link> & {
  href: string
  currentClassName?: string | undefined
}) {
  const current = isCurrent(usePathname(), href)
  return (
    <Link
      href={href}
      aria-current={current ? 'page' : undefined}
      className={cn(className, current && currentClassName)}
      {...props}
    />
  )
}
export function SectionsMenu({
  items,
  labels,
}: {
  items: readonly NavTypeItem[]
  labels: NavLabels
}) {
  const pathname = usePathname()
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const open = openedAt === pathname
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenedAt(null)
        buttonRef.current?.focus()
      }
    }
    const pointer = (e: PointerEvent) => {
      const target = e.target as Node
      if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target))
        setOpenedAt(null)
    }
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', pointer)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', pointer)
    }
  }, [open])
  const active = items.some((i) => !i.pinned && isCurrent(pathname, i.href))
  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="sections-panel"
        aria-current={active ? 'true' : undefined}
        onClick={() => setOpenedAt(open ? null : pathname)}
        className={cn(styles.link, active && styles.current, 'cursor-pointer')}
      >
        <span className={cn(styles.linkName, 'inline-flex items-center gap-1')}>
          {labels.sections}
          <ChevronDown aria-hidden="true" className={cn('size-5', open && 'rotate-180')} />
        </span>
        <span className={styles.linkSecondary}>{labels.sectionsHint}</span>
      </button>
      <div ref={panelRef} id="sections-panel" hidden={!open} className={styles.panel}>
        <div className="mx-auto w-full max-w-[1440px] px-5 md:px-10 xl:px-[100px]">
          <ul className={styles.panelGrid}>
            {items.map((i) => (
              <li key={i.key}>
                <Link
                  href={i.href}
                  className={styles.panelItem}
                  aria-current={isCurrent(pathname, i.href) ? 'page' : undefined}
                >
                  <span className="block font-display text-3xl font-bold">{i.name}</span>
                  {i.secondary === '' ? null : (
                    <span className="block font-bold text-teal">{i.secondary}</span>
                  )}
                  <span className="block text-ink-2">{i.description}</span>
                  <span className="mt-1 block text-sm text-ink-meta">
                    {i.countText}
                    {i.pinned ? ` · ${labels.pinned}` : null}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={routes.search()}
            className="mt-6 inline-flex min-h-11 items-center font-bold text-teal underline underline-offset-4"
          >
            {labels.allPosts}
          </Link>
        </div>
      </div>
    </>
  )
}
export function MobileMenu({
  items,
  labels,
}: {
  items: readonly NavTypeItem[]
  labels: NavLabels
}) {
  const pathname = usePathname()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.close()
  }, [pathname])
  return (
    <>
      <button
        type="button"
        aria-label={labels.openMenu}
        onClick={() => ref.current?.showModal()}
        className="inline-flex size-11 cursor-pointer items-center justify-center md:hidden"
      >
        <MenuIcon aria-hidden="true" className="size-6" />
      </button>
      <dialog ref={ref} aria-label={labels.primary} className={styles.dialog}>
        <div className="flex min-h-16 items-center justify-end border-b border-rule px-5">
          <button
            type="button"
            aria-label={labels.closeMenu}
            onClick={() => ref.current?.close()}
            className="inline-flex size-11 items-center justify-center"
          >
            <CloseIcon aria-hidden="true" className="size-6" />
          </button>
        </div>
        <nav aria-label={labels.primary} className="px-5 py-6">
          <ul className="flex flex-col">
            {items.map((i) => (
              <li key={i.key} className="border-b border-rule">
                <Link
                  href={i.href}
                  className="flex min-h-14 items-baseline justify-between gap-4 py-3"
                  aria-current={isCurrent(pathname, i.href) ? 'page' : undefined}
                >
                  <span>
                    <span className="font-display text-3xl font-bold">{i.name}</span>{' '}
                    {i.secondary === '' ? null : (
                      <span className="text-ink-meta">({i.secondary})</span>
                    )}
                  </span>
                  <span className="text-sm text-ink-meta">{i.countText}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-8 mb-2 text-sm font-bold text-ink-meta">{labels.moreLinks}</p>
          {[
            { href: routes.about(), text: labels.about },
            { href: routes.search(), text: labels.search },
            { href: routes.author(siteConfig.authorSlug), text: labels.author },
            { href: routes.roshna(), text: labels.roshna },
          ].map((x) => (
            <Link key={x.href} href={x.href} className="flex min-h-12 items-center">
              {x.text}
            </Link>
          ))}
        </nav>
      </dialog>
    </>
  )
}
