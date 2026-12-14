export const dynamic = 'force-dynamic'

/** Liveness of the front-end server itself. Mirrors the backend's GET /health/live. */
export function GET() {
  return Response.json({ status: 'up' }, { headers: { 'Cache-Control': 'no-store' } })
}
