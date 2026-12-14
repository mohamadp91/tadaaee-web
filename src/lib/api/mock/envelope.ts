import 'server-only'

interface SuccessInit {
  readonly status?: number
  readonly code?: string
  readonly message?: string
}

interface ErrorInit {
  readonly status: number
  readonly code: string
  readonly message: string
  readonly details?: readonly { field: string; code: string; message: string }[]
}

/** Header that marks a response as coming from the mock, never from the backend. */
export const MOCK_HEADER = 'X-Mock-Transport'

const headers = () => ({
  [MOCK_HEADER]: 'tadaee-mock-transport',
  'X-Request-Id': crypto.randomUUID(),
})

/** Same shape as the backend's envelope, so the real parsing path runs against fixtures. */
export function successResponse(path: string, data: unknown, init: SuccessInit = {}): Response {
  const status = init.status ?? 200
  return Response.json(
    {
      status,
      message: init.message ?? 'OK',
      code: init.code ?? 'SUCCESS',
      timestamp: new Date().toISOString(),
      path,
      data,
    },
    { status, headers: headers() },
  )
}

export function errorResponse(path: string, init: ErrorInit): Response {
  return Response.json(
    {
      status: init.status,
      message: init.message,
      code: init.code,
      timestamp: new Date().toISOString(),
      path,
      ...(init.details === undefined ? {} : { details: init.details }),
    },
    { status: init.status, headers: headers() },
  )
}
