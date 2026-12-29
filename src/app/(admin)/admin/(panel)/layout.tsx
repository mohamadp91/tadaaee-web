import type { ReactNode } from 'react'

import { ForbiddenView } from '@/components/feedback/forbidden-view'
import { can } from '@/config/permissions'
import { routes } from '@/config/routes'
import { AdminShell } from '@/features/admin-shell'
import { AccountMenu } from '@/features/auth'
import { getSession } from '@/lib/auth/session'
import { redirectTo } from '@/lib/next-compat'

/**
 * Asks the backend who is signed in (once per request). The proxy only checked that a cookie
 * exists; this is the real check. A role without panel access sees the 403 view and can sign out.
 */
export default async function PanelLayout({ children }: { children: ReactNode }) {
  const user = await getSession()
  if (user === null) redirectTo(routes.admin.login())

  return (
    <AdminShell
      user={user}
      account={<AccountMenu displayName={user.displayName} email={user.email} />}
    >
      {can(user.role, 'admin.panel') ? children : <ForbiddenView />}
    </AdminShell>
  )
}
