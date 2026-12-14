# Tadaee Front-End Contract: Addendum A

**Sections 13 to 25 · Version 1.2 (draft for owner review)**

The contract (version 1.1) stops at section 12.4. The owner asked for the missing sections to be
written, so this addendum was authored by Claude from three sources: the approved design canvas
(all 43 screens, the admin screens in particular), the backend repository (`Tadaaee`), and the rules
already fixed in sections 0 to 12. It continues the numbering, keeps the RFC 2119 keywords, and
follows the same precedence: the canvas wins for visuals, this contract wins for engineering.

Where it departs from the canvas or from sections 0 to 12 it says so (the amendments table and the
**Deviation** markers) and the reason is in `docs/decisions.md`. Items marked **OPEN** need an owner
answer before the branch that builds them. Numbers marked _proposal_ are starting values chosen
here, kept in `src/config`, and cheap to change.

## Amendments to sections 0 to 12

| #   | Section              | Was                                              | Now                                                                                                                                                                                               | Why                                     |
| --- | -------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| A1  | 9.2, 9.4, 11.5, 12.4 | Page numbers; `Paged<T>` with `page` and `total` | Cursor pagination. Query `cursor` and `limit`; response `items`, `nextCursor`, `hasNextPage`. Lists show a "next" link and a link back to the first page; "previous" is the browser's back button | Owner decision; the backend's standard  |
| A2  | 11.5                 | `ApiError.details` is a map                      | The backend's envelope and `details: [{ field, code, message }]`; `ApiError.fieldErrors()` converts to the map `ActionResult` uses                                                                | Backend (decision D-04)                 |
| A3  | 12.1                 | Forward the session token as `Authorization`     | Relay the backend's session cookies and send `X-CSRF-Token` on unsafe methods (section 13.2)                                                                                                      | The backend plans cookie JWTs with CSRF |
| A4  | 12.2 step 5          | `revalidateTag` / `revalidatePath`               | `updateTag` in Server Actions, `revalidateTag(tag, 'max')` in the webhook (wrapped in `src/lib/next-compat.ts`)                                                                                   | Next 16 API (decision D-11)             |
| A5  | 9.3                  | Client component allow-list                      | Adds `ImageLightbox`, `OtpInput`, `ResendCode`, `InlineConfirm`, `UnsavedChangesGuard`, `AutosaveStatus`                                                                                          | Canvas screens 21, 23, 25, 39           |
| A6  | 9.2, 9.3             | `VideoFrame` loads "the embed" after a click     | Video is a CDN file played in a `<video>` element created after the click. No iframes anywhere; `frame-src` stays `'none'`                                                                        | Canvas screen 39                        |
| A7  | 2.4, 11.4            | Phone is the identity                            | Sign-in is **email and password, then a six-digit code sent to the email**. Phone is a fixed attribute shown in users and profile                                                                 | Canvas screens 19, 21, 30, 34           |
| A8  | 3                    | TypeScript, ESLint, webpack and Turbopack        | TypeScript 6.0, ESLint 9, Turbopack only                                                                                                                                                          | Tool limits (decisions D-02, D-03)      |
| A9  | 9.4 (post)           | Review form                                      | Adds a honeypot field (section 22.6)                                                                                                                                                              | Spam control without a captcha          |

---

## 13. Admin panel

### 13.1 Shell and navigation (screens 23 to 38)

- The panel has its own layout (`(admin)/admin/(panel)/layout.tsx`): a header with the wordmark, the
  signed-in email (`dir="ltr"`), «مشاهدهٔ سایت ←» (opens `/`) and «خروج»; a nav with
  «پست‌ها», «نظرها», «کاربران», «تنظیمات», «پروفایل». No domain rail. Every admin page is
  `noindex` and served `Cache-Control: no-store`.
- Nav items come from the permission matrix (`src/config/permissions.ts`), not from conditionals on
  role names. The current item has `aria-current="page"`. Below `md` the nav is a menu button that
  opens a full-screen list (screen 38), using the disclosure pattern of section 10.
- The layout loads the session once (`getSession()`, wrapped in React `cache()` so one request
  asks the backend once), redirects to the login page without one, and renders a 403 view when the
  role lacks the section. A **writer** sees «پست‌ها» (own posts only) and «پروفایل».

| Route                  | admin | writer   |
| ---------------------- | ----- | -------- |
| `/admin/posts`, editor | all   | own only |
| `/admin/reviews`       | ✔     | ✘        |
| `/admin/users`         | ✔     | ✘        |
| `/admin/settings`      | ✔     | ✘        |
| `/admin/profile`       | ✔     | ✔        |

The matrix hides controls; the backend is the authority and its refusals are shown as they come.

### 13.2 Sign-in and session (screens 19 to 22, 36, 37)

1. **`/admin/login`**: email and password. `loginAction` calls `POST /auth/login`. On success the
   backend sends a six-digit code to the email; the action stores the pending challenge in a
   short-lived (10 minutes) `HttpOnly` cookie and redirects to the code page.
2. **`/admin/login/otp`**: `OtpInput`, six single-digit boxes. `inputmode="numeric"`,
   `autocomplete="one-time-code"`, a paste fills all boxes, backspace moves back, Persian and
   Arabic digits are normalized to Latin before sending, and the form submits when the sixth digit
   is entered (a «ورود» button remains). «ارسال دوبارهٔ کد» is disabled with a countdown
   (screen 21 shows ۰۱:۵۲). The countdown length MUST come from the backend response
   (`retryAfterSeconds`, a request in `docs/api-contract.md`); `config/auth.ts` holds a 120 s
   display fallback only. «← بازگشت» returns to step 1.
3. **Errors** (wrong password, wrong code, expired code, `RATE_LIMITED`) show the backend message
   as is. The front end never adds wording that says _which_ credential was wrong.
4. **Success** sets the session and redirects to `next` when it is a same-site path starting with
   `/admin` (not `//`, no scheme), otherwise to `/admin/posts`.
5. **Sign-out** opens a confirmation: «از حساب خارج می‌شوید؟ برای ورود دوباره به رمز عبور و کد
   ایمیل نیاز دارید.» with «خروج» and «انصراف». `logoutAction` calls `POST /auth/logout`, then
   clears the cookies and redirects to the login page, even when the backend call fails.

**Session transport (amendment A3). OPEN: confirm with backend branch 3.** The backend plans
cookie JWTs, refresh rotation with reuse detection, and CSRF. The browser talks only to this
site, so the front end _relays_ the backend's session:

- The action reads the backend's `Set-Cookie` values and sets the same cookies on this site with
  attributes the front end controls: `HttpOnly`, `Secure` in production, `SameSite=Lax`, `Path=/`,
  expiry from the backend. Cookie names are the backend's; `SESSION_COOKIE_NAME` is replaced by
  the list of names once branch 3 fixes them.
- `server-client` forwards them as a `Cookie` header, and the CSRF token as `X-CSRF-Token` on
  `POST`, `PUT`, `PATCH` and `DELETE`. The backend's CORS already allows that header.
- Cookies are only written in Server Actions, Route Handlers and `proxy.ts`, never in Server
  Components. **Refresh happens in `proxy.ts`** (renew shortly before expiry, write the new cookies
  on the response); a Server Component that meets a 401 redirects to the login page.
- `proxy.ts` is an optimistic check (is there a session cookie) and a refresher. It is NOT the
  authorization layer: the panel layout and every action check the role again against the backend.

### 13.3 Posts (screens 23, 24)

- Header «پست‌ها» with counts («۱۴۴ نوشته · ۳ پیش‌نویس») and the button «نوشتهٔ تازه». Counts need a
  backend endpoint, because cursor pages carry no total (`GET /admin/posts/summary`).
- Filters are URL state: a type select («همهٔ بخش‌ها» and the eight types) and status tabs
  («همه», «منتشرشده», «پیش‌نویس», «لغو انتشار»), plus `cursor`.
- Columns: cover thumbnail (the type's default when none) with title, slug (`dir="ltr"`) and a
  media label («رسانه: صدا · PDF»); type (name and secondary name); author; status; created and
  updated (Jalali, `۲۸ آبان ۱۴۰۵`); actions.
- Actions by status: published → «ویرایش», «لغو انتشار», «حذف»; draft and unpublished →
  «ویرایش», «انتشار», «حذف». Writers get «ویرایش» only, on their own posts.
- «حذف» does not open a modal: the row shows «حذف شود؟ بله · خیر» in place (`InlineConfirm`:
  `role="group"`, focus lands on «خیر», `Esc` cancels). Publish, unpublish and delete are Server
  Actions that expire `posts`, `post:{type}:{slug}` and `ratings`.
- Below `md` rows become cards. Row links use `prefetch={false}`.

### 13.4 Reviews (screens 28, 29)

- Intro line «فقط نظرهای تأییدشده زیر نوشته نمایش داده می‌شود.», the button «افزودن نظر», and
  status tabs with the pending count: «همه», «در انتظار تأیید (۱)», «تأییدشده», «ردشده».
- Columns: name («(بدون نام)» when empty), post, rating (`۵٫۰`, one fraction digit through `Intl`),
  text (two lines, then cut), status. Actions: pending → «تأیید», «رد»; approved → «رد»;
  rejected → «تأیید»; always «ویرایش» and «حذف».
- «ویرایش» and «افزودن نظر» open one dialog: name, post, rating, text, status. The text is plain
  text everywhere; it is never rendered as HTML.
- Approve, reject, edit and delete expire `reviews:{postId}`, `ratings` and the post's own tag, so
  the review item MUST include `post: { id, type, slug, title }` (backend request).
- The post field is a search-as-you-type list backed by `GET /admin/posts?q=`. **OPEN**: a plain
  select is unusable with hundreds of posts.

### 13.5 Users (screens 30, 31)

- Columns: user (name and email, `dir="ltr"`), role, phone (`۰۹۱۲ ۰۰۰ ۰۰۰۱`, `dir="ltr"`), status
  («فعال»). Actions «ویرایش», «حذف» (inline confirm).
- Dialog fields: first name, last name, email, phone, role, password. Roles: «Admin — همه‌چیز»,
  «Writer — نوشتن و ویرایش نوشته‌ها», «User — کاربر عادی». A note explains that a guest has no
  account and can only read and review. On edit an empty password means unchanged; the password is
  never shown or returned.
- Phone is an Iranian mobile number: digits normalized (`lib/format/normalize-fa.ts`), then
  `09` plus nine digits. Phone is set at creation and cannot be changed in the profile.
- The UI hides delete and demote for the signed-in user; the backend enforces it.

### 13.6 Site settings (screens 32, 33)

Admin only. One page, one «ذخیرهٔ تنظیمات» button, sections in this order:

1. **Hero**: image (`ImageUploader`, «بازگشت به پیش‌نویس» becomes «بازگشت به پیش‌فرض»), hero text,
   hero subtitle. Empty values fall back to the defaults (section 9.4).
2. **Site and contact**: site name, contact email, contact phone, Telegram, Instagram and Eitaa URLs.
3. **Default covers**: one upload per post type (eight).
4. **File storage (ArvanCloud, S3-compatible)**: a status badge («متصل»), «تست اتصال»
   (`POST /admin/settings/storage/test`), endpoint URL, bucket, CDN or public domain, access key,
   secret key.
5. **Limits**: maximum size in MB for images, PDF, audio and video.
6. **Default SEO**: title and description.

The **secret key is write-only**: the API returns `secretKeyConfigured: boolean`, never the value;
the field is empty with the canvas note «پس از ذخیره دیگر نمایش داده نمی‌شود؛ برای تغییر، مقدار
جدید وارد کنید.»; the action sends it only when filled; it is never logged (redaction list) and
never put in client state beyond the form field. Saving expires the `settings` tag.

### 13.7 Profile (screens 34, 35)

Role badge, «وارد شده با ایمیل: …» (`dir="ltr"`), first and last name (editable), phone
(read-only, with «شمارهٔ تلفن قابل تغییر نیست.»), «ذخیرهٔ تغییرات», «خروج از حساب» (13.2). The
avatar is an initials circle: the canvas shows an «عکس» placeholder but states that only the names
can change. **OPEN**: say if a profile photo upload is wanted.

### 13.8 Admin client state (Zustand)

One store, created **per request** inside `AdminStoreProvider` (`useRef`, never a module
singleton, so nothing leaks between users on the server) and hydrated once from server data:
`profile { id, firstName, lastName, email, role }` and `ui { menuOpen }`. Tokens, cookies, lists
and form drafts are NOT in the store. Lists are server-rendered; forms own their state.

### 13.9 Shared patterns

- Tables are real `<table>` elements with a visually hidden `<caption>` and `scope` on headers.
- Dialogs use the native `<dialog>` with `showModal()`: focus trap, `Esc`, and focus returns to
  the opener come with it.
- Results are shown by `Toaster` (section 15.3), not by `alert()`.
- Dates in tables are Jalali through `lib/format/date.ts`; `<time datetime>` carries the ISO value.

---

## 14. Forms and validation

1. **One schema, three places.** A Zod schema in `src/schemas` validates the form in the browser
   (React Hook Form with `@hookform/resolvers/zod`), the action on the server (always, section
   12.2), and the API response. Messages are validation keys (`vKey`), never text.
2. **Submit** with `useTransition` and a plain object, or `<form action>` where the form needs no
   client logic. Disable the submit button while pending; never double-submit.
3. **Errors.** Field errors from `ActionResult.fieldErrors` are applied with `setError`, then focus
   moves to the first invalid field. The form-level `error.message` is announced by a
   `role="alert"` region above the submit button. A field error is linked with `aria-describedby`
   and `aria-invalid="true"`.
4. **Persian input.** Persian and Arabic digits are normalized to Latin before validation and
   sending, in phone, OTP and numeric fields (`normalizeFa`). Display always goes back through
   `Intl` with `fa-IR`. Trailing whitespace is trimmed; internal ZWNJ is preserved.
5. **Attributes.** Every control has a visible `<label>`; `autocomplete` is set on email, password
   (`current-password`, `new-password`), name and one-time-code fields; emails, slugs and URLs use
   `dir="ltr"` and `inputmode` where it helps.
6. **Never** log, store in client state, or echo back a password, a code, or a secret key.
7. **Initial limits** (_proposal_, in `src/config/limits.ts`; the backend's limits win):

| Field                    | Limit                            |
| ------------------------ | -------------------------------- |
| Post title               | 150                              |
| Post subtitle            | 250                              |
| Slug                     | 120, letters, digits and hyphens |
| `contentAuthor`          | 100                              |
| SEO title / description  | 60 / 160 (the canvas counters)   |
| SEO keywords             | 10 items, 40 characters each     |
| Image alt text, caption  | 200, 300                         |
| Review name, email, text | 60, 254, 2000                    |
| First and last name      | 60                               |
| Email                    | 254                              |

---

## 15. States, errors and feedback

### 15.1 The four states

Every page and every list implements **loading**, **empty**, **error** and **content**, in that
order of design effort. Loading is quiet: no skeleton shimmer, a stable-height placeholder and a
visually hidden `role="status"` text (`common.loading`). Empty states say what is missing and offer
the next action (for example «نوشتهٔ تازه»). Error states offer «تلاش دوباره» and «صفحهٔ اول».

### 15.2 Which error shows what

| Situation                           | What the person sees                                                                         |
| ----------------------------------- | -------------------------------------------------------------------------------------------- |
| Backend answered with an error      | Its `message`, as is, in the form-level alert or a toast                                     |
| Field validation (client or server) | Text from `validation.json` next to the field                                                |
| Network, timeout, invalid response  | Text from `errors.json`; a retry control where the action is repeatable                      |
| Session expired (401 on a page)     | Redirect to `/admin/login?next=…` (validated); on an action, the message plus a sign-in link |
| Forbidden (403)                     | The 403 view with a link back; controls were already hidden by the matrix                    |
| Unpublished or unknown public slug  | A real 404 (`notFound()`)                                                                    |
| Unexpected exception                | `error.tsx`; the server already logged it; the beacon (section 16.4) reports the client side |

### 15.3 Feedback

- `Toaster` (client): success and failure of actions. Success uses `role="status"`
  (`aria-live="polite"`), failure `role="alert"`. At most three at once, success clears after 5 s,
  failure stays until dismissed. It is mounted once in the admin layout.
- Long or irreversible actions (publish, delete, sign out) are confirmed first; the cancel option is
  the default focus.
- No optimistic updates: the server is the truth. The pending state is the feedback.
- `UnsavedChangesGuard` (editor, settings, dialogs with edits) warns on `beforeunload` and on
  in-app navigation while a form is dirty.

---

## 16. Logging and telemetry

### 16.1 Server logger (built in branch 1)

`src/lib/logger/server-logger.ts`: one JSON object per line on stdout, levels `trace` to `fatal`
from `LOG_LEVEL`, `child()` loggers, redaction by field name (`redact.ts`). No `console.*` anywhere
(lint). Messages are English; people never see them.

| Level   | Use                                                                                                   |
| ------- | ----------------------------------------------------------------------------------------------------- |
| `error` | Needs attention: unexpected exceptions, failed readiness, 5xx from the backend                        |
| `warn`  | Expected refusals and failures: 4xx from the backend, forbidden, rate limited, client-reported errors |
| `info`  | Lifecycle: server start, webhook accepted                                                             |
| `debug` | Per-request trace: backend calls with status, attempt and duration                                    |

Production runs at `info`. Never log: passwords, codes, tokens, cookies, secret keys, full emails
or phones, request bodies. Field redaction does not scrub text inside an error message, so error
messages MUST NOT contain secrets.

### 16.2 Correlation

One id per unit of work: `createCorrelationId()` per request or action, sent to the backend as
`X-Request-Id`, present on every log line of that work, and read back from the backend's response so
both logs can be joined. Errors returned to the browser never contain the id (nothing for an
attacker); the log does.

### 16.3 Framework hook

`instrumentation.ts` validates configuration at start and logs every unhandled request error
through `onRequestError` (Node.js runtime only; the entry file stays Edge-safe).

### 16.4 Client error beacon

`ClientErrorReporter` (a client component mounted in the root layout) listens for `error` and
`unhandledrejection`; `error.tsx` and `global-error.tsx` report boundary errors. All go through
`reportClientError()` in `src/lib/logger/client-reporter.ts`:

- Payload: `{ kind, message (≤ 500), stack (≤ 4000), digest (≤ 64), path }`. `path` is
  `location.pathname` only: no query string, no fragment, no user data.
- At most five reports per page load, de-duplicated by kind and message.
- Sent with `navigator.sendBeacon` (fallback `fetch` with `keepalive`) to `POST /api/telemetry`,
  the only client network call besides uploads.
- The route accepts JSON only, at most 8 KB, from the same origin (`Sec-Fetch-Site`, or `Origin`
  against `SITE_URL`); it validates with Zod, caps itself at 60 events per minute per server
  instance, logs a `warn` line (`source: "client"`) and answers `204`. Anything else gets
  `400`, `403`, `413` or `429` and is not logged as an event.

---

## 17. SEO and metadata

1. **Builders** in `src/lib/seo`: `buildMetadata()` (title, description, canonical, Open Graph,
   Twitter, robots), `jsonLd` helpers, `canonical()`. Pages never write metadata by hand.
2. **Titles** use the template `%s — تداعی`; the landing page uses the default SEO title from
   settings. A post uses `seoTitle` then `title`; the description uses `seoDescription` then the
   first 160 characters of `plainText`, cut at a word boundary.
3. **Canonical** URLs are absolute from `SITE_URL`, no query string, no trailing slash except `/`.
   Open Graph: `og:locale` `fa_IR`, `og:type` `website` or `article`, the cover or
   `public/images/og-default.png`.
4. **Indexing rules** (with cursor pagination):

| Page                                                          | Robots                                        |
| ------------------------------------------------------------- | --------------------------------------------- |
| Landing, type list (first page), post, about, author, Roshna  | `index,follow`                                |
| Type list with `?cursor=` (cursors change as content changes) | `noindex,follow`, canonical to the first page |
| Type list with `?q=`, `/search`                               | `noindex,follow`                              |
| `/admin/*`, `/api/*`                                          | `noindex`; also `Disallow` in `robots.txt`    |

5. **JSON-LD** (rendered by one `JsonLd` server component that escapes `<` as `\u003c`):
   `WebSite` and `Organization` on the landing page; `Article` on every post (`headline`,
   `author` as `Person` from `contentAuthor`, `datePublished`, `dateModified`, `image`,
   `inLanguage: "fa"`, `articleSection` = the type's secondary name, `publisher`);
   `AudioObject` and `VideoObject` in `associatedMedia` when a post has them (ISO 8601 duration);
   `BreadcrumbList` (home, type, post).
6. **`sitemap.ts`** lists the landing page, the eight type pages, about, author, Roshna and every
   published post with `lastModified` from `updatedAt`; it walks the cursor-paginated newest list
   and splits with `generateSitemaps()` above 45 000 URLs. **`robots.ts`** allows indexing only when `NODE_ENV` is `production` **and** the new variable
   `ALLOW_INDEXING=true` is set (default `false`, added with the SEO work in branch 2), so a preview
   or staging deployment is never indexed by accident; when allowed it permits everything except the
   rows above. **`feed.xml`** carries the newest 30 posts across all
   types: title, link, guid, `pubDate`, `dc:creator` and a plain-text excerpt (not the full body).
   All three use the `posts` cache tag.
7. **Slugs.** A changed slug answers `308` (`permanentRedirect`) from the backend's slug history;
   an unpublished or deleted post answers `404`, never a soft 200.
8. **Document rules.** One `<h1>` per page; `<time datetime>` for dates; `alt` is required for
   content images and checked at publish; links to other sites in post bodies get
   `rel="noopener noreferrer"`.

---

## 18. Rich-text editor

Quill 2, client only, admin only, loaded with `next/dynamic` (`ssr: false`) on the two editor
routes so no other page ships it. A different editor is allowed only if Quill cannot meet this
section, and only after asking the owner (section 3).

### 18.1 What the editor can express (screen 25)

The toolbar is exactly the canvas's, built as our own markup (no Quill Snow theme CSS):

| Control          | Quill format                   | Output HTML                                             |
| ---------------- | ------------------------------ | ------------------------------------------------------- |
| «تیتر»           | `header: 2`                    | `<h2>`                                                  |
| «زیرتیتر»        | `header: 3`                    | `<h3>`                                                  |
| «پررنگ»          | `bold`                         | `<strong>`                                              |
| «نقل‌قول»        | `blockquote`                   | `<blockquote>`                                          |
| «نقل‌قول برجسته» | custom block `pull-quote`      | `<aside class="pull-quote">`                            |
| «فهرست»          | `list: ordered \| bullet`      | `<ol>` `<ul>`                                           |
| «پیوند»          | `link`                         | `<a href>` (http, https, mailto only)                   |
| «تصویر»          | custom embed `figure-image`    | `<figure><img alt><figcaption>`                         |
| «خط جداکننده»    | custom embed `divider`         | `<hr>`                                                  |
| «پانویس»         | custom inline embed `footnote` | `<sup><a href="#fn-n">` and a notes list at the end     |
| «بیتِ شعر»        | custom block `bayt`            | two hemistichs, `<div class="poem-bayt">`               |
| «شعر نو»         | custom block `free-verse`      | `<div class="poem-free">`, line breaks and indents kept |
| «LTR/RTL»        | `direction`                    | `dir="ltr"` on a block                                  |

Nothing else is allowed: **no italic, underline, strike, colour, size, font or alignment**
(consistent with the typesetting rules of section 7.5). `formats` is an explicit whitelist, and
the clipboard matchers drop everything outside it when text is pasted.

### 18.2 Data

- **Source of truth is the Delta** (`contentDelta`). The editor also produces `getSemanticHTML()`.
- On save the **Server Action never trusts the browser's HTML**: it sanitizes with the shared
  allowlist (18.3), derives `plainText` from the sanitized HTML, and sends
  `{ contentDelta, contentHtml, plainText }` to the backend. The backend MUST sanitize or reject
  HTML again on write (a request in `docs/api-contract.md`); `readingMinutes` is the backend's.
- Size limit: `contentDelta` at most 1 MB (_proposal_, `config/limits.ts`).
- Public rendering goes through one component, `SafeHtml`, the only place allowed to use
  `dangerouslySetInnerHTML` (lint `react/no-danger`, one documented exception). It sanitizes with
  the same allowlist again. Public pages are cached, so that costs nothing per visit.

### 18.3 The sanitizer allowlist (`src/lib/security/sanitize-html.ts`)

Tags: `p br h2 h3 strong blockquote aside ul ol li a figure img figcaption hr sup div section span`.
Attributes: `a[href, rel, target]`, `img[src, alt, width, height, loading]`, `dir` (`rtl` or `ltr`),
`id` (only `fn-` and `fnref-` prefixes), `class` (only `pull-quote`, `poem-bayt`, `poem-hemistich`,
`poem-free`, `footnotes`). Schemes for `href`: `http`, `https`, `mailto`. `img[src]` MUST be on the
CDN origin or a relative path. No `style`, no event handlers, no `iframe`, `script`, `svg`, `form`.

### 18.4 Behaviour

- **Autosave** (screen 25 shows «ذخیره شد · ۱۴:۲۲»): a debounce of 3 s after the last change
  (_proposal_), skipped when nothing changed, with `AutosaveStatus` (`aria-live="polite"`):
  «در حال ذخیره…», «ذخیره شد · HH:mm», or «ذخیره نشد» with a retry.
  **Deviation (OPEN).** Autosave applies to drafts and unpublished posts only. The canvas also
  shows it on a published post, but there it would silently change a live page seconds after each
  keystroke. For a published post the editor shows «تغییرات ذخیره‌نشده» and needs an explicit
  «ذخیره»; `UnsavedChangesGuard` protects against leaving.
- **Concurrent edits.** The editor sends the `updatedAt` it loaded as `expectedUpdatedAt`; the
  backend answers `CONFLICT` if the post changed meanwhile, and the editor shows that message
  instead of overwriting. (Request for backend branch 4.)
- **Publish checks** (in the schema, before the backend call): title, type and slug present; every
  content image has alt text; SEO title and description within their limits.
- **Images** are inserted through the media flow of section 19; the blot stores
  `{ mediaId, url, alt, caption }`.
- **Undo** and redo are Quill's history; the toolbar is a `role="toolbar"` with labelled buttons
  (`adminEditor.toolbar.*`) and arrow-key navigation.
- The right-hand panel (screen 25) and the mobile «تنظیمات نوشته» screen (27) edit the same form
  state: status, type, author (the registrant), `contentAuthor`, cover, media list, SEO fields with
  counters («۴۸ از ۶۰»), keywords as removable chips. Buttons: «انتشار», «ذخیرهٔ پیش‌نویس»,
  «لغو انتشار» according to status.
- Editor styles live in `styles/prose/editor.module.css`; the public article and poem styles in
  `styles/prose/article.module.css` and `poem.module.css` render the same HTML, so what the editor
  shows is what the reader gets.

---

## 19. Media and uploads (ArvanCloud)

Per screen 39: a post has zero or more media items of four kinds, stored in ArvanCloud object
storage (S3-compatible) and delivered from the CDN origin.

### 19.1 Kinds, types and limits

| Kind  | Extensions   | MIME types                               | Default limit |
| ----- | ------------ | ---------------------------------------- | ------------- |
| image | jpg png webp | `image/jpeg`, `image/png`, `image/webp`  | 10 MB         |
| pdf   | pdf          | `application/pdf`                        | 30 MB         |
| audio | mp3 m4a      | `audio/mpeg`, `audio/mp4`, `audio/x-m4a` | 50 MB         |
| video | mp4 webm     | `video/mp4`, `video/webm`                | 500 MB        |

`src/config/media.ts` holds the allowed types and these defaults. The effective limits are the
ones an admin saved in settings (section 13.6); the front end reads them and checks before
uploading, but the backend enforces them.

### 19.2 Upload flow (the only direct browser-to-storage traffic)

1. **Pre-check** in the browser: kind from extension and MIME together, size against the limit.
   Failures use `errors.upload.unsupportedType` and `errors.upload.tooLarge`.
2. **`requestUploadAction({ kind, mimeType, sizeBytes, filename })`** → `POST /admin/media/presign`
   → `{ mediaId, uploadUrl, method, headers, expiresAt }`. The front end MUST check that the
   origin of `uploadUrl` equals `UPLOAD_ORIGIN` before using it (the CSP also enforces it).
3. **Browser upload** with `XMLHttpRequest` (for progress, which `fetch` cannot report) straight to
   `uploadUrl`. Progress shows as «۶۳٪ · در حال بارگذاری…», announced politely and throttled to
   every 10%. `Cancel` aborts; a network failure shows `errors.upload.interrupted` with «تلاش دوباره».
   At most two uploads run at once (`config/media.ts`, _proposal_).
4. **`confirmUploadAction(mediaId)`** → `POST /admin/media/:id/confirm`; the backend checks that
   the object exists and matches kind and size, and returns the `Media`. Only then does the item
   become «ذخیره شد».
5. `uploadUrl` is opaque and never logged. Resumable or multipart upload for the 500 MB video is
   the backend's call; the front end treats the presign response as a single `PUT` until told
   otherwise.

### 19.3 Metadata (per `Media`, section 11.3)

Images: `alt` and `caption` required, `credit` optional («عکس: نام عکاس»). Audio and video: optional
`transcript`; video: optional poster (defaults to the post's cover). PDF: file name taken from the
post title, `pages` and `sizeBytes` shown. Metadata is edited in the editor's media list and saved
with the post.

### 19.4 Public rendering (screen 39)

- **Images**: always `width` and `height` (no layout shift), `loading="lazy"` below the first
  screen, `decoding="async"`, and the cover or hero image `fetchpriority="high"`. A click opens
  `ImageLightbox` (native `<dialog>`, `Esc`, focus return, caption shown). **OPEN:** responsive
  variants «از فضای ابری» need ArvanCloud's image-resize URL format; until it is confirmed,
  `src/lib/media/image-url.ts` returns the original URL and is the single place to change.
- **Audio** (`AudioPlayer`): `preload="none"`, never autoplays, speeds 1×, 1.25×, 1.5×, a seek
  bar, elapsed and total time, and the transcript behind a toggle («متن گفتار»).
- **Video** (`VideoFrame`): a 16:9 poster with a play button and the duration and size; the
  `<video>` element is created only after the click. No `iframe`.
- **PDF**: «مشاهده» opens in a new tab (`rel="noopener"`), «دانلود» downloads. A `download`
  attribute is ignored on a cross-origin URL, so the backend MUST provide `downloadUrl` (a link
  that answers `Content-Disposition: attachment`) for PDFs.

### 19.5 Security

The browser's MIME type is never trusted (the backend verifies on confirm); storage keys are
random and set by the backend; file names are shown as text, never as HTML; access and secret
keys exist only in the write-only settings form (13.6). Deleting calls `DELETE /admin/media/:id`;
orphan clean-up belongs to the backend.

---

## 20. Accessibility

Target: **WCAG 2.2 level AA** on every page, public and admin.

1. **Structure.** The skip link is the first focusable element. Landmarks: one `<header>`, one
   `<nav aria-label>` per navigation, one `<main id="main-content">`, one `<footer>`. One `<h1>`
   per page and no skipped heading levels. The search form is `role="search"`.
2. **Keyboard.** Everything works without a mouse, in a visual order that matches the DOM order.
   Focus is always visible (the 2 px teal outline in `globals.css`); nothing removes it.
   Disclosures follow section 10; dialogs are native `<dialog>` (focus trap, `Esc`, focus return);
   `InlineConfirm` moves focus to the safe choice.
3. **Targets.** Icon-only controls and inline actions have a 44 × 44 px hit area (above the 24 px
   WCAG 2.2 minimum) and an `aria-label` from i18n.
4. **Colour and contrast.** Only the pairs listed in `styles/globals.css` may carry text. State is
   never shown by colour alone (status chips carry words). `gold` and `rule` never carry text.
5. **Forms.** Section 14: visible labels, `aria-invalid`, errors tied with `aria-describedby`, an
   alert region for form-level errors, and focus on the first invalid field.
6. **Announcements.** Toasts (15.3), autosave status, upload progress (every 10%) and the resend
   countdown (announced at start and at zero, not every second) use `aria-live` regions.
7. **Media.** Audio and video never autoplay; controls are real buttons with labels; a transcript
   is offered when present; images need alt text, and purely decorative images use `alt=""`.
8. **Bidirectional text.** Latin runs inside Persian text (emails, slugs, URLs, English titles)
   use `dir="ltr"` or `<bdi>`. A block the author switched to LTR keeps `dir="ltr"`.
9. **Motion and zoom.** `prefers-reduced-motion` is honoured (`globals.css`). Layout reflows at
   320 CSS px and 200 % zoom with no horizontal scroll; text is never clipped.
10. **Language.** `<html lang="fa" dir="rtl">`. Persian digits are display only: the DOM keeps
    values a screen reader and an input method can read.

**Verification** (no test tooling, by the owner's decision, so this is a checklist run by the
branch author and recorded in the pull request): a keyboard-only pass over every new page; 200 %
zoom and 320 px width; a screen-reader smoke test of the main task (NVDA or VoiceOver); contrast of
any new colour pair against section 7.3. Mechanical parts are enforced by `eslint-plugin-jsx-a11y`
(already part of `eslint-config-next`).

---

## 21. Performance

Performance is first in the tie-break order (section 1). Budgets are measured, not guessed.

### 21.1 Baseline and budgets

Measured on the branch-1 production build of `/` (`next start`, responses compressed, preloaded
assets counted), with `scripts/measure-page.mjs`:

| Asset (home page)      | Branch 1 measured | Budget for public pages (_proposal_)                     |
| ---------------------- | ----------------- | -------------------------------------------------------- |
| HTML                   | 3 KB              | 30 KB                                                    |
| JavaScript, first load | **190 KB**        | **210 KB** (page code adds ≤ 20 KB)                      |
| CSS                    | 3 KB              | 25 KB                                                    |
| Fonts (3 faces)        | **157 KB**        | 165 KB; no extra faces or weights without owner approval |
| Critical path total    | **353 KB**        | 440 KB (no media)                                        |

Admin routes: JavaScript ≤ 260 KB excluding the editor; the Quill chunk, loaded only on the two
editor routes, ≤ 130 KB (_proposal_). Of the 190 KB, about 160 KB is React and the Next.js client
runtime and cannot be reduced by this project; every kilobyte above it is ours.

User-centred targets (75th percentile, mid-range phone on slow 4G): **LCP ≤ 2.5 s, CLS ≤ 0.1,
INP ≤ 200 ms**. A branch that exceeds a budget says so in its pull request with the reason, or
fixes it.

### 21.2 Rules

1. **Server first.** Server Components by default; client components only from the allow-list
   (9.3), as small leaves. No client-side data fetching (9.1).
2. **Cache.** Public pages are statically rendered, cached with tags, and expired on change
   (12.1, 12.3). A static CSP (decision D-08) keeps them cacheable: a nonce-based policy would
   force a render per request.
3. **i18n weight.** `NextIntlClientProvider` is NOT in the root layout; it is mounted only in the
   layout or subtree that holds client components needing translations (the admin panel, the
   review form), with `pickClientMessages([...])`. In branch 1 this removed 13 KB from every page.
4. **Fonts.** Self-hosted, subset, `font-display: swap`, metric-adjusted fallbacks; only declared
   faces are preloaded. Adding a face means re-measuring.
5. **Images.** Always `width` and `height`; `loading="lazy"` below the first screen;
   `fetchpriority="high"` on the single LCP image; modern formats and sizes from the CDN
   (19.4). Covers in lists are thumbnails, not originals.
6. **Media.** `preload="none"` for audio; video created after a click; nothing autoplays.
7. **Data.** List endpoints return light items (no `contentHtml`); independent reads run in
   parallel with `Promise.all`; repeated reads in one request use React `cache()`. Default page
   size comes from `siteConfig.defaultPageSize` (12).
8. **CSS.** Tailwind removes unused utilities; shared CSS Modules stay small; no animation
   library; `content-visibility: auto` on long below-the-fold lists and sections.
9. **Navigation.** Next's link prefetch stays on for navigation links and is turned off
   (`prefetch={false}`) for admin table rows and any list of more than about twenty links.
10. **Third-party code.** None today. Analytics, if the owner wants it, is cookie-less, loaded
    after interaction, and counted against the budget.

`scripts/measure-page.mjs` (`npm run measure -- /`) prints the table above for any route of a
running production server. Run it on every branch that adds a public page.

---

## 22. Security

The front end is a thin, server-side client of a backend that holds the real authority. Its job is
to not weaken it.

1. **Secrets and origins.** The backend URL, secrets and the webhook secret are server-only
   (`server-only`, env validation, no `NEXT_PUBLIC_` except site and CDN origins). The mock
   adapter cannot run in production.
2. **Authorization** happens on the server, three times: `proxy.ts` (optimistic), the panel layout
   (session and role), and every action (`createAction`'s `authorize`, before validation). The
   matrix only hides controls.
3. **Sessions** (13.2): `HttpOnly`, `Secure`, `SameSite=Lax` cookies written by the front end
   server; never readable by scripts; the CSRF token is forwarded as a header. The browser only
   ever talks to this site, so no cross-site cookie setup is needed.
4. **Server Actions** are checked by Next against `Origin` and `Host`. Behind a proxy,
   `serverActions.allowedOrigins` lists the site host. Inputs are validated again on the server.
5. **Open redirect.** `next` and any user-influenced redirect target must be a same-site path
   (starts with `/`, not `//`, no backslash, no scheme); otherwise it is ignored.
6. **Spam and abuse.** The backend rate-limits and holds reviews as `pending`. The review form
   adds a **honeypot** field (hidden from people and assistive technology, `tabindex="-1"`,
   `autocomplete="off"`); a filled honeypot makes the action return success without sending.
   `/api/telemetry` and `/api/revalidate` validate method, size, origin or signature, and
   content type before doing anything.
7. **XSS.** Post HTML passes the allowlist twice (18.2, 18.3) and is rendered by one component;
   reviews, names and every other text are escaped by React; JSON-LD escapes `<`; the CSP
   forbids plugins, framing and foreign form targets. Lint forbids `dangerouslySetInnerHTML`
   outside `SafeHtml`.
8. **SSRF.** The front end never fetches a URL a person or a record supplied. Backend paths are
   fixed strings with encoded segments (`server-client` rejects anything else); the upload URL is
   used by the browser, not the server, and only if its origin equals `UPLOAD_ORIGIN`.
9. **Headers** (done): CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
   `Permissions-Policy`, COOP, HSTS in production. Admin responses are `Cache-Control: no-store`.
10. **Logging** never contains secrets or personal data (16.1).
11. **Supply chain.** `npm ci` from a committed lockfile, `npm audit --omit=dev` in CI, every
    dependency justified in `docs/decisions.md`, no install scripts added by us.
12. **Uploads** (19.5): browser MIME type never trusted, backend verifies on confirm.

**Webhook** (`POST /api/revalidate`, built in branch 1): headers `X-Timestamp` (Unix seconds) and
`X-Signature: sha256=<hex>`, where the signature is HMAC-SHA256 with `REVALIDATE_SECRET` over
`<timestamp>.<raw body>`. Compared in constant time; timestamps outside ±5 minutes are refused
(replay limit); the body is `{ "tags": [...] }` with at most 50 tags, each matching the shapes in
`cache-tags.ts`. Invalid requests get `401` or `400` and a `warn` log line without the secret.

---

## 23. Build, CI and deployment

1. **Toolchain.** Node 22 (`.nvmrc`, `engines`), npm only, `npm ci` in CI, TypeScript 6.0 and
   ESLint 9 until the tool limits in decision D-02 lift.
2. **CI** (`.github/workflows/ci.yml`, one job): `npm ci`, `npm run check` (Prettier and ESLint,
   which includes module boundaries), `npm run typecheck`, `npm run i18n:check`, `npm run build`,
   `npm audit --omit=dev --audit-level=high`. `npm run ci` runs the same steps locally and MUST
   pass before a pull request. There are no test steps (section 0).
3. **Environments.**

| Environment | `NODE_ENV`  | `API_MODE`       | Notes                                                                              |
| ----------- | ----------- | ---------------- | ---------------------------------------------------------------------------------- |
| Development | development | `mock` or `live` | Port 3001; the backend allows `http://localhost:3001`                              |
| Preview     | production  | `live`           | Own `SITE_URL`; `ALLOW_INDEXING` unset, so robots disallows all (17.6)             |
| Production  | production  | `live` only      | https `SITE_URL`; real `REVALIDATE_SECRET`; `ALLOW_INDEXING=true`; mock is refused |

4. **Runtime.** A Node.js server running `next start` (or the standalone output) behind a reverse
   proxy or CDN that serves `/_next/static/*` with the immutable headers Next already sends.
   **OPEN:** the hosting target is not decided, so `output: 'standalone'` is not enabled yet; it is
   a one-line change plus a start-script change once the target is known.
5. **Health.** `GET /api/health` (liveness) and `GET /api/health/ready` (reaches the backend;
   `200` or `503`) are for the platform's probes.
6. **Configuration.** All variables are in `.env.example` and validated at start; a bad value
   stops the server with an error that names the variable and not its value. Secrets come from the
   platform's secret store, never from the repository.
7. **Release.** One merge, one pull request, one human approval; `main` is protected (no direct
   pushes, CI required). Releases are tagged `v0.x.y` until the owner calls 1.0. The pull request
   report (template in `.github/`) is the changelog.
8. **Operations.** Logs are JSON on stdout. Alert on `level: "error"` and on readiness `503`. The
   correlation id (16.2) ties a front-end line to the backend line of the same request.

---

## 24. Lint and code-quality rules

Run by `npm run lint` and therefore by CI. Each rule below is enforced mechanically; the file is
`eslint.config.mjs`.

| Rule                                                                                                                                               | Why                                                                                                          |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `boundaries/dependencies`                                                                                                                          | Layer rules of 4.3; features expose only `index.ts`                                                          |
| `import/no-cycle`                                                                                                                                  | No import cycles                                                                                             |
| `no-console`                                                                                                                                       | Use the logger (16.1)                                                                                        |
| `@typescript-eslint/no-explicit-any`, `no-non-null-assertion`                                                                                      | Types are honest                                                                                             |
| `@typescript-eslint/consistent-type-imports`                                                                                                       | Type-only imports stay type-only                                                                             |
| `@typescript-eslint/no-floating-promises`, `no-misused-promises`                                                                                   | No lost errors                                                                                               |
| `i18next/no-literal-string` (JSX text, `aria-label`, `alt`, `title`, `placeholder`)                                                                | No hard-coded text (6.4)                                                                                     |
| `no-restricted-syntax`: `process.env` outside `src/config`, `src/lib/api/transport.ts`, `src/instrumentation.ts`                                   | One reader of the environment                                                                                |
| `no-restricted-syntax`: `ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right`, `border-l`, `border-r` in `className` and `cn()` | RTL-first (7.1)                                                                                              |
| `react/no-danger`                                                                                                                                  | HTML only through `SafeHtml` (18.2)                                                                          |
| `no-restricted-globals` (`fetch`) in `src/components` and `src/features`                                                                           | No client fetch to the backend (9.1); the uploader and reporter live elsewhere or carry a reasoned exception |
| `eslint-plugin-jsx-a11y` (from `eslint-config-next`)                                                                                               | Mechanical accessibility checks                                                                              |
| Prettier with the Tailwind plugin                                                                                                                  | Formatting and class order                                                                                   |

Not mechanical, so enforced in review: no hard-coded URLs or colours outside config and tokens;
`@apply` lines in CSS Modules use logical properties too; every new dependency is justified in
`docs/decisions.md`; every new `OPEN` item is recorded there.

---

## 25. Milestones

The five-branch plan replaces the original milestone list. Each branch is one pull request and one
review gate (see `docs/architecture/branch-milestones.md`). **Definition of done for every
branch:** `npm run ci` passes; the pull request report is complete (template); new public pages
are measured against 21.1; accessibility checklist (20) done for new pages; `docs/decisions.md`
updated; no `OPEN` item of that branch is left unanswered; a fresh clone builds.

| #   | Branch                       | Delivers (sections, canvas screens)                                                                                                                                                            | Exit criteria beyond the definition of done                                                                                                             |
| --- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `infra/web-foundation`       | 1 to 8, 12, 16, 22 (webhook, headers), 24; error pages (17, 18)                                                                                                                                | Runs against the real backend's health; budgets baselined; webhook and beacon verified by request                                                       |
| 2   | `feat/public-site`           | 9 to 11, 17, 19.4, 20, 21; screens 0 to 18, 41, 42. Shell, nav, landing, type list (cursor), post (article and poem), search, about, author, Roshna, media players, SEO, sitemap, robots, feed | Every public screen at desktop and mobile; mock fixtures for every read; Persian half-space check in a browser; LCP image set; budgets met              |
| 3   | `feat/admin-access`          | 13.1, 13.2, 13.5, 13.7 to 13.9, 14, 15; screens 19 to 22, 30, 31, 34 to 38. Sign-in and code, session relay, `proxy.ts`, permission matrix, admin shell, users, profile, `Toaster`, forms kit  | Sign-in and sign-out work against the backend or its mock; writer and admin see different panels; redirect and cookie rules of 13.2 and 22 hold         |
| 4   | `feat/admin-editorial`       | 13.3, 13.6, 18, 19.1 to 19.3, 19.5; screens 23 to 27, 32, 33, 39, 40. Posts list, editor, autosave, media upload, settings                                                                     | Editor chunk within budget and absent from other pages; sanitizer allowlist proven with hostile input; upload cancel, retry and failure paths exercised |
| 5   | `feat/community-and-release` | 13.4; review form and rating, Roshna like, popular list, webhook live with the backend; screens 28, 29; the review of 20 to 23 across the whole site; release checklist                        | Spam controls in place; full accessibility and performance pass recorded; release notes and operations notes written                                    |

**Dependencies.** Branches 2 to 5 run on the mock adapter until the matching backend branch
exists (`docs/api-contract.md` lists, per endpoint, the front-end branch and what it asks of the
backend). Switching an endpoint from mock to live changes `API_MODE`, not components.

**Owner decisions before each branch** are listed in `docs/architecture/branch-milestones.md`;
the answers given so far are in `docs/decisions.md`.
