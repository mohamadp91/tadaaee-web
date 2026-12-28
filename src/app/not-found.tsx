import { NotFoundContent } from '@/components/layout/not-found-content'
import { PublicShell } from '@/components/layout/public-shell'
import { getShellData } from '@/features/site'
export default async function NotFound() {
  return (
    <PublicShell shell={await getShellData()}>
      <NotFoundContent />
    </PublicShell>
  )
}
