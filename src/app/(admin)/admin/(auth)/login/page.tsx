import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

import { routes } from '@/config/routes'
import { LoginForm } from '@/features/auth'
import { safeNextPath } from '@/lib/auth/guards'
import { getSession } from '@/lib/auth/session'
import { redirectTo } from '@/lib/next-compat'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('adminLogin')
  return { title: t('title') }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const raw = (await searchParams).next
  const next = typeof raw === 'string' ? raw : undefined

  if ((await getSession()) !== null) redirectTo(safeNextPath(next))

  const t = await getTranslations('adminLogin')
  return (
    <>
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl">{t('title')}</h1>
        <p className="text-ink-2">{t('lead')}</p>
      </header>
      <LoginForm next={next} />
      <Link href={routes.home()} className="font-bold text-teal underline underline-offset-4">
        {t('backToSite')}
      </Link>
    </>
  )
}
