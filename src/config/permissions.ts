import { routes } from './routes'

export const ROLES = ['admin', 'writer', 'user'] as const
export type Role = (typeof ROLES)[number]

/**
 * Mirrors the backend (src/common/security/permissions.ts). The matrix only hides controls;
 * the backend is the authority and its refusals are shown as they come.
 */
const WRITER = [
  'content.read',
  'content.create',
  'content.update.own',
  'content.publish.own',
  'profile.manage',
] as const

const ADMIN = [
  ...WRITER,
  'content.update.any',
  'content.publish.any',
  'content.delete',
  'comments.moderate',
  'ratings.moderate',
  'users.manage',
  'authors.manage',
  'taxonomy.manage',
  'site_settings.manage',
] as const

/** `admin.panel` exists only here: the backend lets every active user sign in. */
export type Permission = (typeof ADMIN)[number] | 'admin.panel'

const BY_ROLE: Readonly<Record<Role, readonly Permission[]>> = {
  admin: [...ADMIN, 'admin.panel'],
  writer: [...WRITER, 'admin.panel'],
  user: ['content.read', 'profile.manage'],
}

export function can(role: Role, permission: Permission): boolean {
  return BY_ROLE[role].includes(permission)
}

export type AdminNavKey =
  'posts' | 'reviews' | 'authors' | 'taxonomy' | 'users' | 'settings' | 'profile'

interface NavEntry {
  readonly key: AdminNavKey
  readonly permission: Permission
  readonly href: string
}

const NAV: readonly NavEntry[] = [
  { key: 'posts', permission: 'content.create', href: routes.admin.posts() },
  { key: 'reviews', permission: 'comments.moderate', href: routes.admin.reviews() },
  { key: 'authors', permission: 'authors.manage', href: routes.admin.authors() },
  { key: 'taxonomy', permission: 'taxonomy.manage', href: routes.admin.taxonomy() },
  { key: 'users', permission: 'users.manage', href: routes.admin.users() },
  { key: 'settings', permission: 'site_settings.manage', href: routes.admin.settings() },
  { key: 'profile', permission: 'profile.manage', href: routes.admin.profile() },
]

export const SECTION_PERMISSION = Object.fromEntries(
  NAV.map((entry) => [entry.key, entry.permission]),
) as Readonly<Record<AdminNavKey, Permission>>

/** Navigation items this role may see. Empty for roles without panel access. */
export function adminNavFor(role: Role): readonly { key: AdminNavKey; href: string }[] {
  if (!can(role, 'admin.panel')) return []
  return NAV.filter((entry) => can(role, entry.permission)).map(({ key, href }) => ({ key, href }))
}
