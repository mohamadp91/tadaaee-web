import { getTranslations } from 'next-intl/server'

import { ForbiddenView } from '@/components/feedback/forbidden-view'
import { RoleName } from '@/components/ui/role-name'
import { getSession } from '@/lib/auth/session'

import { PasswordForm } from './password-form'
import { ProfileForm } from './profile-form'

export async function ProfilePanel() {
  const user = await getSession()
  if (user === null) return <ForbiddenView />
  const t = await getTranslations('adminProfile')

  return (
    <div className="flex max-w-xl flex-col gap-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl">{t('title')}</h1>
        <p className="text-ink-2">{t('lead')}</p>
      </header>

      <dl className="flex flex-col gap-3">
        <div className="flex gap-3">
          <dt className="font-bold">{t('role')}</dt>
          <dd>
            <RoleName role={user.role} />
          </dd>
        </div>
        <div className="flex gap-3">
          <dt className="font-bold">{t('email')}</dt>
          <dd dir="ltr">{user.email}</dd>
        </div>
      </dl>

      <ProfileForm displayName={user.displayName} />

      <section aria-labelledby="password-heading" className="flex flex-col gap-6">
        <h2 id="password-heading" className="text-2xl">
          {t('password.title')}
        </h2>
        <PasswordForm />
      </section>
    </div>
  )
}
