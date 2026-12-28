import 'server-only'

import { errorResponse, successResponse } from './envelope'
import type { MockContext, MockHandler } from './types'

type Role = 'admin' | 'writer' | 'user'

interface MockUser {
  id: string
  email: string
  displayName: string
  role: Role
  active: boolean
  password: string
  createdAt: string
  updatedAt: string
}

const STAMP = '2026-01-01T00:00:00.000Z'

/** Sign in with admin@example.com / mock-password-1234 (writer@example.com is a writer). */
const users: MockUser[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    email: 'admin@example.com',
    displayName: 'مدیر نمونه',
    role: 'admin',
    active: true,
    password: 'mock-password-1234',
    createdAt: STAMP,
    updatedAt: STAMP,
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    email: 'writer@example.com',
    displayName: 'نویسندهٔ نمونه',
    role: 'writer',
    active: true,
    password: 'mock-password-1234',
    createdAt: STAMP,
    updatedAt: STAMP,
  },
]

const adminView = (user: MockUser) => ({
  id: user.id,
  email: user.email,
  displayName: user.displayName,
  role: user.role,
  active: user.active,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
})
const sessionView = (user: MockUser) => ({
  email: user.email,
  displayName: user.displayName,
  role: user.role,
})

const unauthenticated = (path: string) =>
  errorResponse(path, {
    status: 401,
    code: 'UNAUTHENTICATED',
    message: 'برای ادامه باید وارد شوید.',
  })
const forbidden = (path: string) =>
  errorResponse(path, { status: 403, code: 'FORBIDDEN', message: 'شما به این بخش دسترسی ندارید.' })
const weakPassword = (path: string, field: string) =>
  errorResponse(path, {
    status: 422,
    code: 'VALIDATION_FAILED',
    message: 'داده‌های واردشده معتبر نیست.',
    details: [{ field, code: 'too_small', message: 'رمز عبور باید دست‌کم ۱۲ نویسه باشد.' }],
  })

function cookieValue(init: RequestInit, name: string): string | undefined {
  const header = new Headers(init.headers).get('cookie') ?? ''
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return rest.join('=')
  }
  return undefined
}

function currentUser(init: RequestInit): MockUser | undefined {
  const token = cookieValue(init, 'tadaee_access')
  const id = token?.startsWith('mock.') === true ? token.slice(5) : undefined
  return users.find((user) => user.id === id && user.active)
}

/** Same rule as the backend: an allowed Origin and X-CSRF-Token equal to the csrf cookie. */
function csrfOk(init: RequestInit): boolean {
  const headers = new Headers(init.headers)
  const csrf = cookieValue(init, 'tadaee_csrf')
  return (
    headers.get('origin') !== null && csrf !== undefined && headers.get('x-csrf-token') === csrf
  )
}

function withSession(response: Response, user: MockUser): Response {
  const base = 'HttpOnly; SameSite=Lax'
  response.headers.append(
    'set-cookie',
    `tadaee_access=mock.${user.id}; Max-Age=900; Path=/; ${base}`,
  )
  response.headers.append(
    'set-cookie',
    `tadaee_refresh=mock.${user.id}; Max-Age=604800; Path=/api/v1/admin/auth; ${base}`,
  )
  response.headers.append(
    'set-cookie',
    `tadaee_csrf=mock-csrf-${user.id}; Max-Age=604800; Path=/; ${base}`,
  )
  return response
}

const body = (init: RequestInit): Record<string, unknown> => {
  try {
    return JSON.parse(String(init.body)) as Record<string, unknown>
  } catch {
    return {}
  }
}
const text = (value: unknown): string => (typeof value === 'string' ? value : '')

function guarded(
  handler: (context: MockContext, user: MockUser) => Response,
  options: { admin?: boolean } = {},
): MockHandler {
  return (context) => {
    const user = currentUser(context.init)
    if (user === undefined) return unauthenticated(context.path)
    const method = (context.init.method ?? 'GET').toUpperCase()
    if (method !== 'GET' && !csrfOk(context.init)) return forbidden(context.path)
    if (options.admin === true && user.role !== 'admin') return forbidden(context.path)
    return handler(context, user)
  }
}

const routes: Readonly<Record<string, MockHandler>> = {
  'POST /admin/auth/sign-in': ({ path, init }) => {
    const input = body(init)
    const user = users.find((u) => u.email === text(input.email).trim().toLowerCase())
    if (user === undefined || !user.active || user.password !== text(input.password)) {
      return errorResponse(path, {
        status: 401,
        code: 'INVALID_CREDENTIALS',
        message: 'ایمیل یا رمز عبور درست نیست.',
      })
    }
    return withSession(
      successResponse(path, { user: sessionView(user), csrfToken: `mock-csrf-${user.id}` }),
      user,
    )
  },

  'GET /admin/auth/me': ({ path, init }) => {
    const user = currentUser(init)
    return user === undefined
      ? unauthenticated(path)
      : successResponse(path, { user: sessionView(user) })
  },

  'POST /admin/auth/refresh': ({ path, init }) => {
    const token = cookieValue(init, 'tadaee_refresh')
    const user = users.find((u) => token === `mock.${u.id}` && u.active)
    if (user === undefined || new Headers(init.headers).get('origin') === null) {
      return unauthenticated(path)
    }
    return withSession(
      successResponse(path, { user: sessionView(user), csrfToken: `mock-csrf-${user.id}` }),
      user,
    )
  },

  'POST /admin/auth/logout': guarded(({ path }) => {
    const response = new Response(null, { status: 204 })
    for (const name of ['tadaee_access', 'tadaee_csrf']) {
      response.headers.append('set-cookie', `${name}=; Max-Age=0; Path=/`)
    }
    response.headers.append('set-cookie', 'tadaee_refresh=; Max-Age=0; Path=/api/v1/admin/auth')
    void path
    return response
  }),

  'GET /admin/users': guarded(
    ({ path }) => successResponse(path, { items: users.map(adminView) }),
    {
      admin: true,
    },
  ),

  'POST /admin/users': guarded(
    ({ path, init }) => {
      const input = body(init)
      if (text(input.password).length < 12) return weakPassword(path, 'password')
      const role = text(input.role) as Role
      const user: MockUser = {
        id: crypto.randomUUID(),
        email: text(input.email).trim().toLowerCase(),
        displayName: text(input.displayName).trim(),
        role,
        active: true,
        password: text(input.password),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      users.push(user)
      return successResponse(path, { user: adminView(user) }, { status: 201, code: 'CREATED' })
    },
    { admin: true },
  ),

  'PATCH /admin/profile': guarded(({ path, init }, me) => {
    me.displayName = text(body(init).displayName).trim() || me.displayName
    me.updatedAt = new Date().toISOString()
    return successResponse(path, { user: adminView(me) })
  }),

  'PUT /admin/profile': guarded(({ path, init }, me) => {
    const input = body(init)
    if (me.password !== text(input.currentPassword)) {
      return errorResponse(path, {
        status: 401,
        code: 'INVALID_CREDENTIALS',
        message: 'رمز عبور فعلی درست نیست.',
      })
    }
    if (text(input.password).length < 12) return weakPassword(path, 'password')
    me.password = text(input.password)
    return new Response(null, { status: 204 })
  }),
}

function updateUser(id: string): MockHandler {
  return guarded(
    ({ path, init }) => {
      const user = users.find((u) => u.id === id)
      if (user === undefined) {
        return errorResponse(path, {
          status: 404,
          code: 'USER_NOT_FOUND',
          message: 'کاربر پیدا نشد.',
        })
      }
      const input = body(init)
      if (typeof input.displayName === 'string') user.displayName = input.displayName.trim()
      if (typeof input.role === 'string') user.role = input.role as Role
      if (typeof input.active === 'boolean') user.active = input.active
      user.updatedAt = new Date().toISOString()
      return successResponse(path, { user: adminView(user) })
    },
    { admin: true },
  )
}

function resetPassword(id: string): MockHandler {
  return guarded(
    ({ path, init }) => {
      const user = users.find((u) => u.id === id)
      if (user === undefined) {
        return errorResponse(path, {
          status: 404,
          code: 'USER_NOT_FOUND',
          message: 'کاربر پیدا نشد.',
        })
      }
      const password = text(body(init).password)
      if (password.length < 12) return weakPassword(path, 'password')
      user.password = password
      return new Response(null, { status: 204 })
    },
    { admin: true },
  )
}

export function matchAuthRoute(method: string, path: string): MockHandler | undefined {
  const exact = routes[`${method} ${path}`]
  if (exact !== undefined) return exact

  const match = /^\/admin\/users\/([^/]+)(\/password)?$/.exec(path)
  if (match === null) return undefined
  const id = match[1] ?? ''
  if (match[2] === undefined && method === 'PATCH') return updateUser(id)
  if (match[2] !== undefined && method === 'PUT') return resetPassword(id)
  return undefined
}
