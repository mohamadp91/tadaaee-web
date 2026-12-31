'use server'

import type { Permission } from '@/config/permissions'
import { cacheTags } from '@/lib/api/cache-tags'
import {
  addCommentRequest,
  deleteCommentRequest,
  deleteRatingRequest,
  fetchApprovedComments,
  fetchMyRating,
  rateRequest,
  setCommentStatusRequest,
} from '@/lib/api/endpoints/community'
import { assertPermission } from '@/lib/auth/session'
import { relayVoterCookie, voterHeaders } from '@/lib/community/voter'
import { createAction } from '@/lib/errors/safe-action'
import {
  commentInputSchema,
  idInputSchema,
  moreCommentsInputSchema,
  ratingInputSchema,
  setCommentStatusInputSchema,
  slugInputSchema,
} from '@/schemas/community.schema'

const authorize = (permission: Permission) => async () => {
  await assertPermission(permission)
}
export const submitCommentAction = createAction({
  name: 'community.comment',
  schema: commentInputSchema,
  handler: ({ slug, ...body }) => addCommentRequest(slug, body),
})
export const rateAction = createAction({
  name: 'community.rate',
  schema: ratingInputSchema,
  revalidate: ({ slug }) => [cacheTags.community(slug)],
  handler: async ({ slug, score }) =>
    rateRequest(slug, score, await voterHeaders(), relayVoterCookie),
})
export const moreCommentsAction = createAction({
  name: 'community.moreComments',
  schema: moreCommentsInputSchema,
  handler: ({ slug, cursor }) => fetchApprovedComments(slug, cursor),
})
export const setCommentStatusAction = createAction({
  name: 'community.setCommentStatus',
  schema: setCommentStatusInputSchema,
  authorize: authorize('comments.moderate'),
  handler: ({ id, status }) => setCommentStatusRequest(id, status),
})
export const deleteCommentAction = createAction({
  name: 'community.deleteComment',
  schema: idInputSchema,
  authorize: authorize('comments.moderate'),
  handler: async ({ id }) => {
    await deleteCommentRequest(id)
  },
})
export const deleteRatingAction = createAction({
  name: 'community.deleteRating',
  schema: idInputSchema,
  authorize: authorize('ratings.moderate'),
  handler: async ({ id }) => {
    await deleteRatingRequest(id)
  },
})
