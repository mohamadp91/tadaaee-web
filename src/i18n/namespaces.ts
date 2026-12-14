/**
 * Every message namespace, one JSON file each in messages/<locale>/. A namespace is added here in
 * the same commit that adds its file. `npm run i18n:check` verifies the two stay in sync.
 */
export const NAMESPACES = ['common', 'errors', 'validation', 'postTypes'] as const

export type Namespace = (typeof NAMESPACES)[number]
