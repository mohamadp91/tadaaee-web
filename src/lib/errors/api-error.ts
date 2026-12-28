import type { ApiFieldDetail } from '@/schemas/api.schema'

/** An error the backend answered with its envelope. `message` is localized and shown as is. */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: readonly ApiFieldDetail[]
  readonly requestId: string | undefined

  constructor(init: {
    status: number
    code: string
    message: string
    details?: readonly ApiFieldDetail[] | undefined
    requestId?: string | undefined
  }) {
    super(init.message)
    this.name = 'ApiError'
    this.status = init.status
    this.code = init.code
    this.details = init.details ?? []
    this.requestId = init.requestId
  }

  /** Backend `details` as the form-friendly shape used by ActionResult: field -> messages. */
  fieldErrors(): Record<string, string[]> {
    const grouped: Record<string, string[]> = {}
    for (const detail of this.details) {
      ;(grouped[detail.field] ??= []).push(detail.message)
    }
    return grouped
  }
}

export function hasFieldError(error: unknown, field: string): boolean {
  return error instanceof ApiError && error.details.some((detail) => detail.field === field)
}
