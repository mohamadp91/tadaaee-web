import 'server-only'

import { fetchPublicSite } from './site'

/** Public site settings: the backend shape (title, description, about, socialLinks). */
export const getPublicSettings = fetchPublicSite
