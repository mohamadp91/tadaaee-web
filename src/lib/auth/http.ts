import { AppError } from '@/lib/errors/app-error'

/** HTTP status for a failed `assertPermission` in a Route Handler, or undefined for other errors. */
export function authFailureStatus(error: unknown): 401 | 403 | undefined {
  if (!(error instanceof AppError)) return undefined
  if (error.kind === 'unauthorized') return 401
  if (error.kind === 'forbidden') return 403
  return undefined
}
