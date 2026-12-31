export function firstParam(value: string | readonly string[] | undefined): string | undefined {
  const raw = typeof value === 'string' ? value : value?.[0]
  return raw === undefined || raw === '' ? undefined : raw
}

export function withParams(path: string, params: Record<string, string | undefined>): string {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') query.set(key, value)
  }
  const text = query.toString()
  return text === '' ? path : `${path}?${text}`
}

export const isPlausibleCursor = (value: string): boolean => /^[A-Za-z0-9_-]{1,512}$/.test(value)

/** A slug the backend accepts: letters, digits, hyphen or half-space between words. */
export const isPlausibleSlug = (value: string): boolean =>
  value.length <= 160 && /^[\p{L}\p{M}\p{N}]+(?:[-\u200c][\p{L}\p{M}\p{N}]+)*$/u.test(value)

export function decodeSegment(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
