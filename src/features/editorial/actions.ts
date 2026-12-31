'use server'

import {
  createPostRequest,
  deletePostRequest,
  transitionPostRequest,
  updatePostRequest,
} from '@/lib/api/endpoints/content'
import { fetchMediaPage } from '@/lib/api/endpoints/media'
import { createAuthorRequest, updateAuthorRequest } from '@/lib/api/endpoints/authors'
import {
  createTermRequest,
  deleteTermRequest,
  updateTermRequest,
} from '@/lib/api/endpoints/taxonomy'
import { cacheTags } from '@/lib/api/cache-tags'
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
import {
  createAuthorInputSchema,
  createTermInputSchema,
  deleteTermInputSchema,
  updateAuthorInputSchema,
  updateTermInputSchema,
} from '@/schemas/directory.schema'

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

/* Authors, categories and tags. Public lists show author names, so the `posts` tag expires too. */
export const createAuthorAction = createAction({
  name: 'authors.create',
  schema: createAuthorInputSchema,
  authorize: authorize('authors.manage'),
  revalidate: () => [cacheTags.posts],
  handler: (input) => createAuthorRequest(input),
})

export const updateAuthorAction = createAction({
  name: 'authors.update',
  schema: updateAuthorInputSchema,
  authorize: authorize('authors.manage'),
  revalidate: () => [cacheTags.posts],
  handler: ({ id, ...body }) => updateAuthorRequest(id, body),
})

export const createTermAction = createAction({
  name: 'terms.create',
  schema: createTermInputSchema,
  authorize: authorize('taxonomy.manage'),
  revalidate: () => [cacheTags.posts],
  handler: ({ kind, ...body }) => createTermRequest(kind, body),
})

export const updateTermAction = createAction({
  name: 'terms.update',
  schema: updateTermInputSchema,
  authorize: authorize('taxonomy.manage'),
  revalidate: () => [cacheTags.posts],
  handler: ({ kind, id, ...body }) => updateTermRequest(kind, id, body),
})

export const deleteTermAction = createAction({
  name: 'terms.delete',
  schema: deleteTermInputSchema,
  authorize: authorize('taxonomy.manage'),
  revalidate: () => [cacheTags.posts],
  handler: async ({ kind, id }) => {
    await deleteTermRequest(kind, id)
  },
})
