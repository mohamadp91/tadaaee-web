import { z } from 'zod'

import { POST_TYPES } from '@/config/post-types'

export const postTypeSchema = z.enum(POST_TYPES)
