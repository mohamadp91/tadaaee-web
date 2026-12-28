import type { ReactNode } from 'react'
import { PublicShell } from '@/components/layout/public-shell'
import { getShellData } from '@/features/site'
export const dynamic = 'force-dynamic'
export default async function PublicLayout({ children }: { children: ReactNode }) {
  return <PublicShell shell={await getShellData()}>{children}</PublicShell>
}
