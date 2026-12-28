export type RefreshResult =
  { readonly ok: true; readonly setCookies: readonly string[] } | { readonly ok: false }

interface RefreshInput {
  readonly apiBaseUrl: string
  readonly siteUrl: string
  readonly refreshCookie: { readonly name: string; readonly value: string }
  readonly timeoutMs: number
}

const inflight = new Map<string, Promise<RefreshResult>>()
const SHARE_RESULT_MS = 3000

async function callBackend(input: RefreshInput): Promise<RefreshResult> {
  try {
    const response = await fetch(`${input.apiBaseUrl.replace(/\/+$/, '')}/admin/auth/refresh`, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        // The backend requires an allowed Origin on refresh.
        Origin: input.siteUrl,
        Cookie: `${input.refreshCookie.name}=${input.refreshCookie.value}`,
      },
      signal: AbortSignal.timeout(input.timeoutMs),
    })
    if (!response.ok) return { ok: false }
    return { ok: true, setCookies: response.headers.getSetCookie() }
  } catch {
    return { ok: false }
  }
}

/**
 * Refresh tokens rotate and the backend detects reuse, so two parallel requests carrying the
 * same refresh cookie (prefetches, two tabs) must not both call the backend. Calls with the same
 * token share one request and its result for a few seconds. This protects one server instance;
 * several instances behind a load balancer still need sticky routing for /admin.
 */
export function refreshSession(input: RefreshInput): Promise<RefreshResult> {
  const key = input.refreshCookie.value
  const shared = inflight.get(key)
  if (shared !== undefined) return shared

  const attempt = callBackend(input)
  inflight.set(key, attempt)
  void attempt.finally(() => {
    setTimeout(() => inflight.delete(key), SHARE_RESULT_MS)
  })
  return attempt
}
