# Decisions log

Contract section 1: every non-trivial decision is recorded here (context, choice, reason). Items
marked **OPEN** need an owner decision; the default is in place and cheap to change.

## Branch 1: `infra/web-foundation`

**D-01 Package name `tadaee-web`. RESOLVED (owner: "yes good").** The backend package is
`tadaee-api`; the contract's folder name was `tadai-web`.

**D-02 TypeScript 6.0 and ESLint 9, not the newest versions.** `typescript-eslint` and
`eslint-config-next` require TypeScript below 6.1, and `eslint-plugin-react` (used by Next's
config) supports ESLint up to 9. The backend uses TypeScript 7; the front end cannot match it until
those tools catch up. `package.json` pins `typescript ~6.0.3` and `eslint ^9`.

**D-03 Turbopack only; no `webpack()` hook.** Next 16 builds with Turbopack by default, and a custom
webpack config breaks `next build`. The contract's "configure SVGR for webpack and Turbopack" is
met for Turbopack only. SVGR runs with `babel: false` because `@svgr/webpack` hard-codes the
classic JSX runtime (needs `React` in scope); Next's compiler builds the JSX instead.

**D-04 Backend response envelope, not the contract's `ApiError` shape.** The backend (Tadaaee repo)
answers `{ status, message, code, timestamp, path, data }`, and errors add
`details: [{ field, code, message }]`. The contract assumed `details: Record<string, string[]>`.
`ApiError.fieldErrors()` converts one to the other so `ActionResult` keeps the contract's shape.
Backend messages are localized from `Accept-Language`, which the client always sends (`fa`).

**D-05 Pagination follows the backend's cursors. RESOLVED (owner).** The contract's page numbers
(`?page=`, `Paged<T>` with `total`) are replaced (amendment A1): list URLs carry `?cursor=` and
`?limit=`, the response is `items`, `nextCursor`, `hasNextPage` (`cursorPageSchema`), and lists show
a "next" link plus a link back to the first page; "previous" is the browser's back button. The
backend defines only the response shape so far; the parameter names `cursor` (opaque string) and
`limit` are this front end's assumption, to be confirmed in backend branch 2 (`infra/data-platform`
builds its cursor helpers). Consequences: no "page N of M" and no totals (the admin counts need
`GET /admin/posts/summary`), and cursor URLs are `noindex` (contract 17.4).

**D-06 `API_BASE_URL` includes `/api/v1`; dev port is 3001.** The backend's CORS default allows
`http://localhost:3001`. Every request sends `Accept-Language`, `Accept: application/json` and a
fresh `X-Request-Id` (the backend ignores incoming ids unless configured to trust them; the
front end logs its own and reads the backend's from the response).

**D-07 Session transport: cookie relay. OPEN: confirm with backend branch 3.** The backend plans
cookie JWTs with refresh rotation and CSRF (its own milestone plan), so the contract's "forward a
token as `Authorization`" no longer fits (amendment A3). The front end relays: the login action
reads the backend's `Set-Cookie` values and sets them on this site (`HttpOnly`, `Secure`,
`SameSite=Lax`), `server-client` forwards them as `Cookie` and adds `X-CSRF-Token` on unsafe
methods (the backend's CORS already allows that header), and `proxy.ts` refreshes. Details in
contract 13.2. `SESSION_COOKIE_NAME` stays a placeholder until the backend fixes its cookie names.

**D-08 Content-Security-Policy: static, for performance. RESOLVED (owner: "best for performance").**
A CSP is the list of things a page is allowed to load and run; the browser blocks the rest. A
nonce-based policy is stricter about inline scripts but forces every page to render per request,
which defeats the cached, statically rendered public pages (performance is first in the tie-break
order). Chosen: a static policy with `script-src 'self' 'unsafe-inline'` (Next's own bootstrap
scripts are inline). Everything else is strict: `frame-ancestors 'none'`, `object-src 'none'`,
`base-uri 'self'`, `form-action 'self'`, `frame-src 'none'` (video is a CDN file, not an embed),
`connect-src` limited to this site and the upload origin, plus the media CDN. Post HTML is
sanitized twice (contract 18.3), which is what really stops script injection here. Not tested in a
real browser (see Known gaps).

**D-09 Env variables.** The contract lists both `SITE_URL` and `NEXT_PUBLIC_SITE_URL` (and the CDN
pair). Both are kept; the public one is optional and must equal the server one. `API_MODE=mock` and
the placeholder `REVALIDATE_SECRET` are rejected in production; `SITE_URL` must be https in
production unless it is a loopback address (so a production build can be previewed locally). Zod's
`z.httpUrl()` rejects `localhost` (it requires a TLD), so `z.url({ protocol: /^https?$/ })` is used.
`NODE_ENV` is set by Next, not by `.env`.

**D-10 i18n loading.** All namespaces load on the server (they never reach the browser by
themselves); `pickClientMessages([...])` chooses what a `NextIntlClientProvider` receives. The
provider is **not** in the root layout: measured, putting it there cost every page 13 KB of
JavaScript. It is mounted only in the layout or subtree that holds client components needing
translations (admin panel, review form). The error boundary reads its static text straight from
the JSON catalog, like `global-error` does. Keys are type-checked through `AppConfig.Messages`.
Message variables that are numbers must be written `{count, number}`: a bare `{count}` prints
Latin digits (found by testing the running app).

**D-11 Revalidation API names.** Next 16 changed them. `updateTag(tag)` (Server Actions only,
read-your-own-writes) and `revalidateTag(tag, 'max')` (webhooks, stale-while-revalidate) are both
wrapped in `src/lib/next-compat.ts` as `expireTagsNow` and `revalidateTagsStale`.

**D-12 Mock adapter.** `API_MODE=mock` swaps the transport for fixtures that return the same
envelope. The mock import sits behind a literal `process.env.NODE_ENV !== 'production'` check, so
the production bundle does not contain it (verified: zero matches in `.next`), and `env.ts` refuses
mock mode in production.

**D-13 Two routes beyond the contract.** `GET /api/health` (liveness) and
`GET /api/health/ready` (reaches the backend; 200 or 503), mirroring the backend's own health
endpoints. Container platforms need them, and the second is the end-to-end proof that the API
client works against the real backend.

**D-14 Fonts.** One subset file per face (`next/font/local` cannot give each file a
`unicode-range`). Markazi Text variable 400 to 700; Scheherazade New 400 and 700. A first, generous
subset (all Arabic presentation forms, every layout feature) cost 231 KB; the second, lean subset
costs 157 KB (about 30% less) after proving with HarfBuzz that shaping is identical to the
original fonts on seven strings at every weight. It drops legacy presentation-form blocks and
stylistic features and keeps ﷼ ﷲ ﷺ. Exact command and test in `public/fonts/README.md`.
**Markazi Text has no ZWNJ glyph in its source font** (Scheherazade New does).

**D-15 Contrast.** All token pairs the contract uses meet WCAG AA, with one exception: `ink-meta` on
`paper-sunken` is 4.45:1. Rule: use `ink-2` on sunken bands. `gold` (2.3) and `rule` (1.3) are
decoration only; `brick` (3.8) is large text only. Recorded in `styles/globals.css`.

**D-16 Dependencies (contract section 3).**

| Package                                                                                                                  | Why                                                        |
| ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| `next`, `react`, `react-dom`                                                                                             | Framework                                                  |
| `next-intl`                                                                                                              | Static text and formatting (contract)                      |
| `zod`                                                                                                                    | Schemas, env validation, API parsing (contract)            |
| `server-only`                                                                                                            | Fails the build if server code reaches the browser         |
| `clsx`, `tailwind-merge`                                                                                                 | `cn()` for composing class names (contract)                |
| `tailwindcss`, `@tailwindcss/postcss`                                                                                    | Styling (contract)                                         |
| `@svgr/webpack`                                                                                                          | Icons as components (contract); loader works in Turbopack  |
| `eslint`, `eslint-config-next`, `eslint-plugin-boundaries`, `eslint-plugin-i18next`, `eslint-import-resolver-typescript` | Lint, module boundaries, no literal text, alias resolution |
| `prettier`, `prettier-plugin-tailwindcss`                                                                                | Formatting, class order                                    |

Deferred to the branch that first uses them: `zustand`, `react-hook-form`, `@hookform/resolvers`,
`quill`, `sanitize-html`.

**D-17 Contract sections 13 to 25 were missing; the owner asked for them to be written.** They
are in `docs/contract-addendum.md` (Addendum A, version 1.2, draft for owner review), written from
the 43-screen canvas, the backend repository and sections 0 to 12. It also lists nine amendments to
earlier sections (A1 to A9). The two items branch 1 had deferred for lack of those sections are now
built: the client error beacon (16.4) and the revalidation webhook (22).

**D-18 Addendum A choices that need the owner's eye (all marked OPEN in the addendum).**

| Item                                           | Default chosen                                                          | Why                                                                                            |
| ---------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Autosave of a **published** post (18.4)        | Off: drafts and unpublished only; published posts need an explicit save | Autosave would change a live page seconds after each keystroke. Deviates from canvas screen 25 |
| Profile photo (13.7)                           | Initials circle, names only editable                                    | Canvas text says only the names can change                                                     |
| Review "post" picker (13.4)                    | Search-as-you-type list                                                 | A plain select is unusable with hundreds of posts                                              |
| Responsive image variants (19.4)               | Original URL until ArvanCloud's resize URL format is known              | One file (`image-url.ts`) changes later                                                        |
| Hosting target and `output: 'standalone'` (23) | Not enabled                                                             | Target unknown                                                                                 |
| Session transport (13.2, D-07)                 | Cookie relay with `X-CSRF-Token`                                        | Matches the backend's plan                                                                     |
| OTP resend countdown (13.2)                    | Backend supplies `retryAfterSeconds`; 120 s display fallback            | Canvas shows a countdown (screen 21)                                                           |

**D-19 Webhook and beacon built in branch 1.** `POST /api/revalidate`: HMAC-SHA256 over
`<timestamp>.<raw body>`, `X-Timestamp` and `X-Signature: sha256=<hex>`, constant-time compare,
5 minute window, a tag allowlist (`isCacheTag`), 16 KB cap. `POST /api/telemetry`: same-origin
(`Sec-Fetch-Site`, else `Origin` against `SITE_URL`), JSON only, 8 KB cap (also enforced for
chunked bodies), strict schema, 60 events per minute per instance (a coarse cap; no per-visitor
tracking on purpose). Their logic lives in `src/lib` because the architecture lint forbids
`app/` from importing schemas; the route files only delegate. Both were exercised with 14
hostile or valid requests each (see the pull request report).

**D-20 Performance is measured and budgeted.** `npm run measure` counts bytes on the wire for any
route of a running production build. Home page, branch 1: HTML 3 KB, JavaScript 190 KB, CSS 3 KB,
fonts 157 KB, critical path 353 KB (it was about 434 KB before the provider and font changes).
About 160 KB of the JavaScript is React and Next.js itself. Budgets are in contract 21.1. An
earlier measurement of 121 KB was wrong (a stale server was answering); the number above comes from
a verified fresh server.

**D-21 Sign-in is email and password only.** Supersedes the OTP design (addendum A7, 13.2). The
backend decided against one-time codes (its decision 0003), so there is no OTP page, no resend
countdown and no `retryAfterSeconds` request. Canvas screens 21 and 22 no longer apply.

**D-22 The front end relays the backend's session cookies.** Sign-in and refresh responses carry
`tadaee_access`, `tadaee_refresh` and `tadaee_csrf` (with `__Host-` or `__Secure-` prefixes when
the backend is secure). They are copied onto this site under the backend's names with attributes
this site controls: HttpOnly, SameSite=Lax, Secure on https or for prefixed names. The refresh
cookie uses `Path=/admin`; access and csrf use `Path=/` (`__Host-` requires it). A server-side
`fetch` sends no Origin, so `server-client` adds `Origin: SITE_URL` and `X-CSRF-Token` (the csrf
cookie value) on unsafe methods. `SITE_URL` must be in the backend's `CORS_ALLOWED_ORIGINS`.
`SESSION_COOKIE_NAME` was removed.

**D-23 Refresh happens in `src/proxy.ts`, with single-flight per refresh token.** The access
cookie lives 15 minutes; when it is gone and the refresh cookie remains, the proxy refreshes and
passes the new cookies to the same request. Parallel requests with one token share one backend
call because the backend detects refresh-token reuse. The proxy is an optimistic check only; the
panel layout asks `/admin/auth/me` again.

**D-24 Users are deactivated, not deleted.** The backend has no user delete, only `active`.
«حذف» became «غیرفعال‌سازی» / «فعال‌سازی». User fields are `displayName`, `email`, `role`,
`active` (no first name, last name or phone). The profile edits `displayName` and changes the
password (minimum 12 characters). The signed-in user is matched by email because `/me` has no id.

**D-25 New feature modules `admin-shell` and `profile`.** The contract's feature list had no home
for the panel chrome or the profile page.

## Known gaps in branch 1 (stated, not hidden)

- **No real browser was available.** Not verified visually or in a browser: layout, font
  rendering and shaping (including half-spaces in Markazi Text titles), and that the CSP does not
  block anything at hydration. Responses, headers, assets and HTML were checked with `curl`.
- **Log messages are not scrubbed.** Redaction works on field names. A secret written inside an
  error message string (for example `new Error('password=…')`) is logged as is. Keep secrets out of
  error messages.
- **Client errors are logged with their message text**, which is the browser's own text and
  could in principle contain page data; the report carries no query string or user fields.
- **The webhook has no replay store.** The 5 minute window limits replay but does not prevent it
  inside the window; tags are idempotent (expiring a tag twice is harmless).
- **`i18n:check` is a static scan, not a parser.** It understands `getTranslations('ns')` /
  `useTranslations('ns')` bound to a variable, `vKey('…')`, and direct JSON imports. A variable
  used for a key must be marked `/* i18n-dynamic */`.
- **RTL class lint covers JSX `className` and `cn()` calls**, not `@apply` lines inside CSS
  modules. Use logical properties there too.

**D-26 One `editorial` feature.** The lint rules allow a feature to import only itself, so the post
list, editor and media library live in `features/editorial` instead of the contract's `posts`,
`editor`, `media`. Branch 3's `admin-shell → auth` import was a violation and is fixed: the panel
layout in `app/` passes the account menu to the shell as a slot.

**D-27 Body model: Quill is an input device, not storage.** The backend stores a custom block body
(story) or stanzas (poem), not Delta or HTML. Quill's formats are restricted to what the backend
holds (bold, italic, https links, headings 2 and 3, quotes, images) and converted in
`lib/editorial/body-delta.ts`. Poems use a textarea. Layout follows `body.type`. Image captions
are not editable and are dropped when a post is saved from this editor.

**D-28 Media is images only, through this site's origin.** The backend accepts JPEG, PNG and WebP up
to 5 MB by raw upload, no presign, no audio, video or PDF. The browser posts the file to
`/api/admin/media` (same-origin, session checked), which relays it with Origin and CSRF headers.
Images are served through `/api/media/[id]` and `/api/admin/media/[id]/file`, so the backend
address stays server-only and the CSP is unchanged. Amends contract 19 and 5.

**D-29 Optimistic concurrency.** Every save sends the loaded `version`. A conflict shows the backend
message and a reload button; the form never silently overwrites.

**D-30 Admin lists use cursors** («بعدی» and «از ابتدا»), not page numbers.

**D-31 Deferred.** Category and tag editing (`PUT /admin/content/:id/terms`; the read endpoint does
not return a post's current terms), author CRUD pages, and the mock backend for editorial
endpoints. Use `API_MODE=live` for branch 4.

**D-32 Post type rules.** A story-body post can take any type except `shabahang`; a poem can only be
`shabahang`. The backend enforces it (`POST_TYPE_BODY_MISMATCH`, `CONTENT_TYPE_FIXED`), the editor
hides the choices that would fail.

**D-33 Ratings and comments follow the backend, not the contract's “reviews”.** The backend has
moderated comments (name and text, no email, no rating attached) and separate anonymous ratings
(1 to 5, one per browser, recognised by its own `tadaee_voter` cookie). The front end has the same
two parts. The review form with name, optional email, rating and text is no longer a thing.

**D-34 The voter cookie is relayed like the session cookies.** The browser's `tadaee_voter` is
forwarded on rating calls and a new one from the backend is set back (HttpOnly, Lax, path `/`).
The visitor's own vote (`mine`) is read through an action on first interaction, never on page view,
so public pages stay cacheable and add no per-visit request.

**D-35 Community data is cached for five minutes.** Comments and rating averages use the tag
`community:{slug}` with `revalidate: 300`. Moderation cannot name the slug (the comment list only
returns `contentId`), so an approval shows up on the public page within five minutes. A backend
webhook calling `/api/revalidate` with that tag would make it instant.

**D-36 Not built, backend has no endpoint:** the Roshna like and popular-from-ratings. Proposed
backend: `POST /public/roshna/like` returning `{ likes }` (one per voter hash, like ratings) with
`likes` also in `GET /public/site`; and `GET /public/content?sort=popular` (or
`/public/content/popular?limit=`) ordered by rating.

**D-37 Roshna is a static page.** Text in `messages/fa/roshna.json`, domain and logo in
`src/config/roshna.ts` (the domain is a placeholder until the real one is known). No like button,
no member list, no backend. Supersedes contract 2.2, 9.4 and the `roshna` setting.

**D-38 Site settings follow the backend.** Four fields: title, description, about, up to 10 https
social links; saved as a whole (`PUT /admin/site-settings`). Hero image, hero subtitle, quote of the
week, contact details, SEO defaults and default covers do not exist on the backend and are static
front-end content unless the backend adds them. Saving expires the `settings` cache tag.

**D-39 Authors follow the backend.** Fields: name, slug, bio, portrait (image), optional team title
and team order (members with a team title appear in `/public/team`), and an optional linked user
(unique per user). There is no delete endpoint, so none in the UI. Pages: `/admin/authors`.

**D-40 Categories and tags: manage only.** `/admin/taxonomy` creates, renames and deletes terms.
Assigning terms to a post is blocked until the backend returns a post's current `termIds`
(`PUT .../terms` replaces everything, so a blind picker would erase terms). Deleting a term removes
it from all posts, and the dialog says so.

**D-41 Quill audit finding.** `npm audit --omit=dev` currently reports one low-severity advisory
for Quill 2.0.3's HTML export feature. This app does not use Quill HTML export; it reads Delta and
converts it to the backend body model. The audit suggests a forced version change, so the current
version is retained pending a compatible upstream fix. Recheck before release.

**D-42 The public layer is an adapter over the backend.** `lib/public/adapt.ts` turns backend items into
the existing view types, so the post components, schemas and shell stay unchanged. Public pages need
`API_MODE=live`; the contract-shaped public mock is no longer used.

**D-43 Rendering.** A story body becomes escaped HTML (bold, https links, headings 2 and 3, quotes,
images through `/api/media/{id}`); a poem becomes one `poem-free` paragraph per stanza. Italic is
dropped (no Persian italics, no `<em>` in the sanitizer), so the editor's italic button has no effect
on the public site and should be removed.

**D-44 What the backend does not provide.** List items carry no ratings (popular items get theirs from
the cached rating endpoint, other lists show none); search has no post-type filter and no total, so
there is no per-type search and no result counts; there is no weekly quote, hero image, phone or
email. These are omitted, not faked.

**D-45 The author page is generic** (`/authors/[slug]`, any author); the footer and landing link to
`siteConfig.authorSlug`, which must exist as an author. Footer social links are the settings' own list.

**D-46 `force-dynamic` stays** on the public layout, sitemap and feed until the production build can
reach the backend. Until then public pages are not cached (performance cost, recorded).
