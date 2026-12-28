/** Every message namespace, one JSON file each in messages/<locale>/. */
export const NAMESPACES = [
  'common',
  'errors',
  'validation',
  'postTypes',
  'adminCommon',
  'adminLogin',
  'adminUsers',
  'adminProfile',
  'nav',
  'landing',
  'list',
  'post',
  'reviews',
  'search',
  'about',
  'author',
  'roshna',
  'footer',
  'seo',
  'media',
] as const
export type Namespace = (typeof NAMESPACES)[number]
