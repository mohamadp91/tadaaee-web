/** Image limits (backend: POST /admin/media, JPEG/PNG/WebP, 5 MB). The backend stays the authority. */
export const MEDIA_MAX_BYTES = 5 * 1024 * 1024
export const MEDIA_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const MEDIA_PAGE_SIZE = 24

/** Same-origin URLs: the browser never learns the backend address (contract section 5). */
export const ADMIN_MEDIA_UPLOAD_PATH = '/api/admin/media'
export const publicMediaPath = (id: string) => `/api/media/${encodeURIComponent(id)}`
export const adminMediaPath = (id: string) => `/api/admin/media/${encodeURIComponent(id)}/file`
