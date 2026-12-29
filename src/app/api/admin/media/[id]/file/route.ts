import { relayImage } from '@/lib/api/relay'
import { authFailureStatus } from '@/lib/auth/http'
import { assertPermission } from '@/lib/auth/session'
import { isUuid } from '@/lib/security/uuid'

/** Editor previews, including images not yet used by a published post. */
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  if (!isUuid(id)) return new Response(null, { status: 404 })

  try {
    await assertPermission('content.create')
  } catch (error) {
    const status = authFailureStatus(error)
    if (status === undefined) throw error
    return new Response(null, { status })
  }

  return relayImage(`/admin/media/${id}/file`, {
    withSession: true,
    cacheControl: 'private, max-age=300',
  })
}
