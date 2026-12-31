# Release checklist

Run in this order. Every item is a real check, not a reminder.

## Build gates

- [ ] `npm ci && npm run typecheck && npm run lint && npm run i18n:check && npm run build` pass.
- [ ] `npm audit --omit=dev` has no high or critical findings. Each remaining one is in `docs/decisions.md`.
- [ ] `API_MODE` is not `mock` in production (the mock module must not be in the production build).

## Environment

- [ ] `.env` has every variable in `env.schema.ts`; `SITE_URL` is the public https origin.
- [ ] Backend `CORS_ALLOWED_ORIGINS` contains exactly `SITE_URL`.
- [ ] Backend runs with secure cookies in production; sign in once and check the three session
      cookies and `tadaee_voter` in devtools (HttpOnly, Secure, SameSite=Lax, refresh path `/admin`).
- [ ] The backend is reachable only from the web server (private network or firewall).

## Behaviour

- [ ] `curl -I` on an unknown post slug returns `404`, not `200` (see the `loading.tsx` note below).
- [ ] An unpublished post returns 404. A changed slug redirects permanently.
- [ ] Sign in, wait for the access cookie to expire (15 min), click a link: still signed in.
- [ ] Rate a post, reload: the average changed after at most five minutes, your vote shows after interaction.
- [ ] Post a comment: it is not visible until approved; approve it in `/admin/reviews`; it appears within five minutes.
- [ ] Upload a 6 MB image and a PDF: both are refused with a clear message.

## Performance

- [ ] Fonts: `curl -s <dynamic page> | grep -o '<link[^>]*preload[^>]*font[^>]*>'` shows the same links as `/`.
- [ ] `src/app/loading.tsx` decision recorded (it wraps every dynamic page in Suspense).
- [ ] `npm run build` output: Quill and Quill CSS appear only in admin editor routes, never in public chunks.
- [ ] Public pages do not call `cookies()` or `headers()` (they stay cacheable). Check the build route table: `/`, `/[type]`, `/[type]/[slug]` are not marked dynamic.
- [ ] Lighthouse (mobile) on `/`, a list, a post: Performance 90+, Accessibility 100, Best Practices 100, SEO 100. LCP under 2.5 s.

## Accessibility (manual)

- [ ] Keyboard only: skip link first, nav menu, dialogs (focus trapped, `Esc` closes, focus returns), forms, rating radios, the editor toolbar.
- [ ] Screen reader pass on: sign-in, post editor, comment form (errors announced, success announced).
- [ ] 200% zoom and a 320 px wide viewport: no horizontal scroll except inside tables.
- [ ] Contrast: gold only for decoration; `ink-meta` never lighter on paper.
- [ ] `prefers-reduced-motion` respected (there is no animation library; check CSS transitions).

## Security

- [ ] Response headers on `/`, an admin page and an API route: CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, frame-ancestors (check with securityheaders.com or curl).
- [ ] Admin pages and `/api/admin/*` answer `Cache-Control: no-store` (the proxy sets it).
- [ ] Sign-in rate limit: the backend sees the web server's address for every visitor. Decide whether to forward the visitor address (trusted `X-Forwarded-For`) before launch.
- [ ] Refresh single-flight is per server instance: with several instances, route `/admin` to one (sticky) or accept occasional refresh-token reuse logouts.
- [ ] No `console.*`, no secrets in the client bundle (`grep -r API_BASE_URL .next/static` is empty).
- [ ] `/api/revalidate` rejects a wrong signature with 401.

## Content and SEO

- [ ] `sitemap.xml`, `robots.txt`, `feed.xml` load; admin and search pages are `noindex`.
- [ ] Every type has at least one published post or an intentional empty state; `others` included.

## Before launch, replace

- [ ] `src/config/roshna.ts` url (currently the placeholder nodefore.ir) and logo (null).
- [ ] `messages/fa/roshna.json` text: confirm or rewrite both intro paragraphs.
- [ ] Sign in as admin, open «تنظیمات»: fill the site name, short description, about text and links; confirm they appear on the public pages.

## Known open items (not blockers unless noted)

- Popular-from-ratings: waiting for a backend endpoint (D-36). The Roshna like was dropped (D-37).
- Assigning categories and tags to posts: blocked until the backend exposes current `termIds` (D-40).
- Image captions are dropped by the editor (D-27).
