# Backend API as consumed by the front end

Source of truth: the backend repository (`mohamadp91/Tadaaee`). This file records what the front
end relies on and what is already available. The contract's endpoint table is section 12.4 of the
Front-End Contract.

## Transport

| Item           | Value                                                                                |
| -------------- | ------------------------------------------------------------------------------------ |
| Base URL       | `API_BASE_URL`, including the `/api/v1` prefix. Server-side only.                    |
| Format         | JSON in and out. `Content-Type: application/json` on requests with a body.           |
| Locale         | `Accept-Language: fa` on every request; the backend localizes `message`.             |
| Correlation    | `X-Request-Id` sent on every request; the backend's own id is read from the response |
| Timeout, retry | `API_REQUEST_TIMEOUT_MS`; one retry for GET on network, timeout, 502, 503, 504       |

## Envelope

Success: `{ status, message, code, timestamp, path, data }`.
Error: `{ status, message, code, timestamp, path, details? }`, with
`details: [{ field, code, message }]` for validation errors.

`message` is shown as is. `code` is stable and may be branched on. Parsing lives in
`src/schemas/api.schema.ts`; a body that does not match is an `invalidResponse` app error.

| Backend code                                                                                                                               | Front-end handling                               |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| `VALIDATION_ERROR`                                                                                                                         | `fieldErrors` on the `ActionResult`              |
| `UNAUTHENTICATED`, `FORBIDDEN`                                                                                                             | Shown as is (branch 3 adds redirects and guards) |
| `NOT_FOUND`, `ROUTE_NOT_FOUND`                                                                                                             | Shown as is; pages call `notFound()`             |
| `RATE_LIMITED`                                                                                                                             | Shown as is                                      |
| `SERVICE_UNAVAILABLE`                                                                                                                      | Retried once for GET, then shown                 |
| `MALFORMED_REQUEST`, `METHOD_NOT_ALLOWED`, `CONFLICT`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `REQUEST_REJECTED`, `INTERNAL_ERROR` | Shown as is                                      |

A response that is not an envelope (a proxy or gateway) becomes an app error chosen by status.

## Endpoints

| Endpoint                                                                             | Backend status               | Front-end branch that uses it                                   |
| ------------------------------------------------------------------------------------ | ---------------------------- | --------------------------------------------------------------- |
| `GET /health/live`, `/health/ready`                                                  | Available (backend branch 1) | 1 (`/api/health/ready`)                                         |
| `GET /settings/public`                                                               | Not built                    | 2                                                               |
| `GET /posts`, `/posts/:type/:slug`, `/posts/popular`, `/posts/newest`, `GET /search` | Not built                    | 2                                                               |
| `POST /admin/auth/sign-in`                                                           | Available (backend branch 3) | `{email, password}` → `{user, csrfToken}` + cookies             |
| `POST /admin/auth/refresh`                                                           | Available (backend branch 3) | Origin + refresh cookie → `{user, csrfToken}` + cookies         |
| `POST /admin/auth/logout`                                                            | Available (backend branch 3) | 204; needs CSRF                                                 |
| `GET /admin/auth/me`                                                                 | Available (backend branch 3) | `{user: {email, displayName, role}}`                            |
| `GET/POST/PATCH /admin/users`, `/admin/users/:id`                                    | Available (backend branch 3) | `{items}` / `{user}`                                            |
| `PUT /admin/users/:id/password`                                                      | Available (backend branch 3) | 204                                                             |
| `PATCH/PUT /admin/profile`                                                           | Available (backend branch 3) | `{displayName}` → `{user}`; `{currentPassword, password}` → 204 |
| `/admin/posts*`, `/admin/media/*`, `/admin/settings`                                 | Not built                    | 4                                                               |
| `POST /reviews`, `/admin/reviews*`, `POST /roshna/like`                              | Not built                    | 5                                                               |

Until an endpoint exists, the front end runs on the mock adapter (`API_MODE=mock`, development
only). Each branch adds its fixtures in `src/lib/api/mock/transport.ts` using the same envelope.
For live admin requests, the backend's `CORS_ALLOWED_ORIGINS` must contain exactly `SITE_URL`
(for example `http://localhost:3001`); the backend rejects requests from any other origin.

## Pagination

Collections are cursor-paginated (decision D-05). The response `data` is
`{ items, nextCursor, hasNextPage }`. The front end sends `?cursor=<opaque>&limit=<n>` and passes
the cursor back untouched. **Assumption for the backend to confirm (backend branch 2):** `cursor`
is an opaque string of at most 512 characters, `limit` is 1 to 50 with a default of 12, and the
order is stable (`createdAt` descending, then `id`). List items are light: no `contentHtml` or
`contentDelta`.

## Webhook: backend to front end

`POST {SITE_URL}/api/revalidate` expires cached public pages after the backend changes content.

| Item        | Value                                                                                                                                     |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Headers     | `X-Timestamp`: Unix seconds. `X-Signature`: `sha256=` and the hex HMAC-SHA256                                                             |
| Signed text | `<timestamp>.<raw request body>`, key `REVALIDATE_SECRET` (shared secret, 32+ characters)                                                 |
| Body        | `{ "tags": ["posts", "post:ravi:the-third-window"] }`, 1 to 50 tags, no other fields                                                      |
| Tags        | `posts`, `ratings`, `settings`, `post:<type>:<slug>`, `reviews:<postId>`                                                                  |
| Answers     | `200 {"revalidated": n}`; `401` bad or missing signature or timestamp outside ±5 minutes; `400` bad body or unknown tag; `413` over 16 KB |

Reference signing (verified against the implementation with `openssl`):

```bash
TS=$(date +%s); BODY='{"tags":["posts"]}'
SIG=$(printf '%s.%s' "$TS" "$BODY" | openssl dgst -sha256 -hmac "$REVALIDATE_SECRET" | awk '{print $2}')
curl -X POST "$SITE_URL/api/revalidate" -H "X-Timestamp: $TS" -H "X-Signature: sha256=$SIG" -d "$BODY"
```

## Client error beacon

`POST /api/telemetry` receives browser errors (contract 16.4): same origin only, JSON,
at most 8 KB, `{ kind, message, stack?, digest?, path }`, answered `204`. It is for the front end's
own use; the backend does not call it.

## What the front end asks of the backend

Collected from contract Addendum A. Each row is a request, not yet a commitment. The branch is
the backend branch where it fits best.

| Backend branch  | Request                                                                                                                                                                                       | Contract         |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| 2 data-platform | Cursor parameters `cursor` and `limit` as in Pagination above; light list items                                                                                                               | A1               |
| 3 identity      | Session cookie names and attributes; where the CSRF token comes from; `GET /auth/me`; refresh rotation behavior the front end can rely on                                                     | 13.2             |
| 3 identity      | Sign-in is email and password, then a six-digit code by email; the challenge state (cookie or `challengeId`); `retryAfterSeconds` on challenge and resend responses                           | 13.2             |
| 3 identity      | Users have `firstName`, `lastName`, `email`, `phone` (Iranian mobile, fixed after creation), `role`, `status`                                                                                 | 13.5             |
| 4 editorial     | Sanitize HTML on write with the allowlist in contract 18.3 (or reject); `contentDelta` at most 1 MB; `plainText` and `readingMinutes` derived                                                 | 18.2             |
| 4 editorial     | Optimistic concurrency: accept `expectedUpdatedAt` and answer `CONFLICT` when the post changed                                                                                                | 18.4             |
| 4 editorial     | The post carries its canonical `slug`; asking for an old slug returns the post so the front end can answer 308                                                                                | 17.7             |
| 4 editorial     | `GET /admin/posts/summary` (`total`, `drafts`) and `GET /admin/posts?q=` for the review post picker; `POST /admin/settings/storage/test`                                                      | 13.3, 13.4, 13.6 |
| 4 editorial     | Media: presign response `{ mediaId, uploadUrl, method, headers, expiresAt }`; confirm verifies object, kind and size; PDFs carry `downloadUrl` that answers `Content-Disposition: attachment` | 19.2, 19.4       |
| 4 editorial     | Settings: the storage secret key is write-only; the API returns `secretKeyConfigured: boolean`                                                                                                | 13.6             |
| 5 community     | Review items include `post: { id, type, slug, title }`                                                                                                                                        | 13.4             |
| 5 community     | The webhook sender: sign and post to `/api/revalidate` as specified above after content, review or settings changes                                                                           | 22               |
