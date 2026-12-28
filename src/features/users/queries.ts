import 'server-only'

import { fetchUsers } from '@/lib/api/endpoints/users'
import type { AdminUser } from '@/types/user'

export async function listUsers(): Promise<readonly AdminUser[]> {
  return (await fetchUsers()).items
}
