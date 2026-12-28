import type { z } from 'zod'

import type { adminUserSchema } from '@/schemas/user.schema'

export type AdminUser = z.infer<typeof adminUserSchema>
