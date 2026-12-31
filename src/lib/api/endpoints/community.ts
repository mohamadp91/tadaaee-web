import 'server-only'

import { z } from 'zod'

import { COMMENTS_PAGE_SIZE, COMMUNITY_REVALIDATE_SECONDS } from '@/config/community'
import {
  adminCommentPageSchema,
  adminRatingPageSchema,
  commentCreatedSchema,
  commentStatusResultSchema,
  publicCommentPageSchema,
  ratingSummarySchema,
} from '@/schemas/community.schema'

import { cacheTags } from '../cache-tags'
import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '../server-client'

const contentPath = (slug: string) => `/public/content/${encodeURIComponent(slug)}`
const sharedCache = (slug: string) => ({
  tags: [cacheTags.community(slug)],
  revalidate: COMMUNITY_REVALIDATE_SECONDS,
})
export const fetchPublicRating = (slug: string) =>
  apiGet(`${contentPath(slug)}/rating`, { schema: ratingSummarySchema, cache: sharedCache(slug) })
export const fetchMyRating = (slug: string, headers: Readonly<Record<string, string>>) =>
  apiGet(`${contentPath(slug)}/rating`, { schema: ratingSummarySchema, headers })
export const rateRequest = (
  slug: string,
  score: number,
  headers: Readonly<Record<string, string>>,
  onResponse: (response: Response) => Promise<void>,
) =>
  apiPut(`${contentPath(slug)}/rating`, {
    schema: ratingSummarySchema,
    body: { score },
    headers,
    onResponse,
  })
export const fetchApprovedComments = (slug: string, cursor: string | undefined) =>
  apiGet(`${contentPath(slug)}/comments`, {
    schema: publicCommentPageSchema,
    query: { limit: COMMENTS_PAGE_SIZE, cursor },
    ...(cursor === undefined ? { cache: sharedCache(slug) } : {}),
  })
export const addCommentRequest = (slug: string, body: { authorName: string; body: string }) =>
  apiPost(`${contentPath(slug)}/comments`, { schema: commentCreatedSchema, body })
export const fetchComments = (status: string, cursor: string | undefined) =>
  apiGet('/admin/comments', {
    schema: adminCommentPageSchema,
    withSession: true,
    query: { status, cursor },
  })
export const setCommentStatusRequest = (id: string, status: string) =>
  apiPatch(`/admin/comments/${encodeURIComponent(id)}`, {
    schema: commentStatusResultSchema,
    withSession: true,
    body: { status },
  })
export const deleteCommentRequest = (id: string) =>
  apiDelete(`/admin/comments/${encodeURIComponent(id)}`, {
    schema: z.undefined(),
    withSession: true,
  })
export const fetchRatings = (cursor: string | undefined) =>
  apiGet('/admin/ratings', { schema: adminRatingPageSchema, withSession: true, query: { cursor } })
export const deleteRatingRequest = (id: string) =>
  apiDelete(`/admin/ratings/${encodeURIComponent(id)}`, {
    schema: z.undefined(),
    withSession: true,
  })
