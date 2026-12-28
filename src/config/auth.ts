/**
 * Auth constants. Cookie names are the backend's (Tadaaee repo,
 * src/api/auth/presentation/auth.routes.ts): `tadaee_access`, `tadaee_refresh`, `tadaee_csrf`,
 * with a `__Host-` (access, csrf) or `__Secure-` (refresh) prefix when the backend runs secure.
 */
export const SESSION_COOKIE_PATTERN = /^(?:__Host-|__Secure-)?tadaee_(access|refresh|csrf)$/

export type SessionCookieBase = 'access' | 'refresh' | 'csrf'

/** The refresh cookie is only sent to /admin on this site; access and csrf need path "/". */
export const REFRESH_COOKIE_PATH = '/admin'

/** Query parameter that carries the page to return to after sign-in. */
export const NEXT_PARAM = 'next'

/** Backend limits (user.routes.ts). The backend stays the authority. */
export const PASSWORD_MIN_LENGTH = 12
export const PASSWORD_MAX_LENGTH = 128
export const DISPLAY_NAME_MAX_LENGTH = 100

export const REFRESH_TIMEOUT_MS = 5000
