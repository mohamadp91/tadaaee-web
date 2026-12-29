import 'server-only'

import { z } from 'zod'

import {
  adminPostListSchema,
  adminPostSchema,
  savedPostSchema,
} from '@/schemas/editorial.schema'
import type { CreatePostInput, UpdatePostInput } from '@/types/editorial'

import { apiDelete, apiGet, apiPatch, apiPost } from '../server-client'

const postPath = (id: string) => `/admin/content/${encodeURIComponent(id)}`

export const fetchAdminPosts = (query: {
  status?: string | undefined
  postType?: string | undefined
  cursor?: string | undefined
}) => apiGet('/admin/content', { schema: adminPostListSchema, withSession: true, query })

export const fetchAdminPost = (id: string) =>
  apiGet(postPath(id), { schema: adminPostSchema, withSession: true })

export const createPostRequest = (body: CreatePostInput) =>
  apiPost('/admin/content', { schema: savedPostSchema, withSession: true, body })

export const updatePostRequest = (id: string, body: Omit<UpdatePostInput, 'id'>) =>
  apiPatch(postPath(id), { schema: savedPostSchema, withSession: true, body })

export const transitionPostRequest = (id: string, action: 'publish' | 'unpublish' | 'archive') =>
  apiPost(`${postPath(id)}/${action}`, { schema: savedPostSchema, withSession: true })

export const deletePostRequest = (id: string) =>
  apiDelete(postPath(id), { schema: z.undefined(), withSession: true })
