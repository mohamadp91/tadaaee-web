import type { z } from 'zod'

import type { sessionUserSchema } from '@/schemas/auth.schema'

export type SessionUser = z.infer<typeof sessionUserSchema>
