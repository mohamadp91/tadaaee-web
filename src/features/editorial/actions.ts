'use server'

import {
  createPostRequest,
  deletePostRequest,
  transitionPostRequest,
  updatePostRequest,
} from '@/lib/api/endpoints/content'
import { fetchMediaPage } from '@/lib/api/endpoints/media'
import type { Permission } from '@/config/permissions'
import { assertPermission } from '@/lib/auth/session'
import { createAction } from '@/lib/errors/safe-action'
import {
  createPostInputSchema,
  deletePostInputSchema,
  listMediaInputSchema,
  transitionPostInputSchema,
  updatePostInputSchema,
} from '@/schemas/editorial.schema'

const authorize = (permission: Permission) => async () => {
  await assertPermission(permission)
}

export const createPostAction = createAction({
  name: 'posts.create',
  schema: createPostInputSchema,
  authorize: authorize('content.create'),
  handler: (input) => createPostRequest(input),
})

/** Sends the version the form loaded. A concurrent change comes back as CONTENT_VERSION_CONFLICT. */
export const updatePostAction = createAction({
  name: 'posts.update',
  schema: updatePostInputSchema,
  authorize: authorize('content.create'),
  handler: ({ id, ...body }) => updatePostRequest(id, body),
})

export const transitionPostAction = createAction({
  name: 'posts.transition',
  schema: transitionPostInputSchema,
  authorize: authorize('content.create'),
  handler: ({ id, action }) => transitionPostRequest(id, action),
})

export const deletePostAction = createAction({
  name: 'posts.delete',
  schema: deletePostInputSchema,
  authorize: authorize('content.delete'),
  handler: async ({ id }) => {
    await deletePostRequest(id)
  },
})

export const listMediaAction = createAction({
  name: 'media.list',
  schema: listMediaInputSchema,
  authorize: authorize('content.create'),
  handler: ({ cursor }) => fetchMediaPage(cursor),
})
