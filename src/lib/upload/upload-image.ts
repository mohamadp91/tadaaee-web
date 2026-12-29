import { ADMIN_MEDIA_UPLOAD_PATH, MEDIA_MAX_BYTES, MEDIA_MIME_TYPES } from '@/config/media'
import { uploadResponseSchema } from '@/schemas/editorial.schema'
import type { MediaItem } from '@/types/editorial'

export type UploadResult =
  | { readonly ok: true; readonly media: MediaItem }
  | { readonly ok: false; readonly code: string; readonly message?: string }

/** Checks the file first so obvious mistakes never leave the browser. */
export async function uploadImage(file: File): Promise<UploadResult> {
  if (!(MEDIA_MIME_TYPES as readonly string[]).includes(file.type)) {
    return { ok: false, code: 'unsupportedType' }
  }
  if (file.size > MEDIA_MAX_BYTES) return { ok: false, code: 'tooLarge' }

  try {
    const response = await fetch(ADMIN_MEDIA_UPLOAD_PATH, {
      method: 'POST',
      headers: { 'Content-Type': file.type },
      body: file,
    })
    const parsed = uploadResponseSchema.safeParse(await response.json().catch(() => undefined))
    if (!parsed.success) return { ok: false, code: 'failed' }
    if (parsed.data.ok) return parsed.data
    return parsed.data.message === undefined
      ? { ok: false, code: parsed.data.code }
      : { ok: false, code: parsed.data.code, message: parsed.data.message }
  } catch {
    return { ok: false, code: 'failed' }
  }
}
