import { z } from 'zod'

export const livenessSchema = z.object({ status: z.literal('up') })
export const readinessSchema = z.object({ status: z.literal('ready') })
