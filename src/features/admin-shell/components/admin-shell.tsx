import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'

import ArrowForward from '@/assets/icons/arrow-forward.svg'
import { adminNavFor } from '@/config/permissions'
import { routes } from '@/config/routes'
import type { SessionUser } from '@/types/auth'

import { AdminAccount } from './admin-account'
import { AdminNav } from './admin-nav'
import { AdminStoreProvider } from './admin-store-provider'

/** Header (wordmark, nav, account) and the main landmark for every panel page. */
export async function AdminShell({
  user,
  children,
}: {
  readonly user: SessionUser
  readonly children: ReactNode
}) {
  const tCommon = await getTranslations('common')
  const t = await getTranslations('adminCommon')

  return (
    <AdminStoreProvider profile={user}>
      <header className="border-b border-rule bg-paper-raised">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-6 py-4">
          <span className="font-display text-2xl font-bold">{tCommon('siteName')}</span>
          <AdminNav items={adminNavFor(user.role)} />
          <div className="ms-auto flex flex-wrap items-center gap-4">
            <Link
              href={routes.home()}
              className="inline-flex min-h-11 items-center gap-1 font-bold text-teal underline underline-offset-4"
            >
              {t('viewSite')}
              <ArrowForward aria-hidden="true" className="size-6 rtl:-scale-x-100" />
            </Link>
            <AdminAccount />
          </div>
        </div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-6xl px-6 py-10">
        {children}
      </main>
    </AdminStoreProvider>
  )
}
