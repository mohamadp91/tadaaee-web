# Tadaee Web

Front end for **Tadaee (تداعی)**, a Persian literary magazine. Next.js App Router, TypeScript,
Tailwind, next-intl. It talks to the [Tadaaee](https://github.com/mohamadp91/Tadaaee) backend.

The engineering contract is the "Tadai Front-End Contract" (version 1.1, sections 0 to 12) plus
[Addendum A](docs/contract-addendum.md) (sections 13 to 25, written for this project). Decisions
that deviate from it, or that it left open, are in [docs/decisions.md](docs/decisions.md).

## Status

Delivered in five milestone branches, the same way as the backend; see
[docs/architecture/branch-milestones.md](docs/architecture/branch-milestones.md).

| #   | Branch                       | Status                |
| --- | ---------------------------- | --------------------- |
| 1   | `infra/web-foundation`       | Done, awaiting review |
| 2   | `feat/public-site`           | Not started           |
| 3   | `feat/admin-access`          | Not started           |
| 4   | `feat/admin-editorial`       | Not started           |
| 5   | `feat/community-and-release` | Not started           |

## Requirements

- Node.js 22 (see `.nvmrc`) and npm 10 or newer. The project uses npm only.
- For live data: the backend running on `http://127.0.0.1:3000` (see its README; it needs Bun).

## Getting started

```bash
npm ci
cp .env.example .env.local   # then edit; see Configuration
npm run dev                  # http://localhost:3001
```

No backend yet? Set `API_MODE=mock` in `.env.local`. Mock mode is for development only and is
rejected in production.

Check that everything is wired:

```bash
curl localhost:3001/api/health         # {"status":"up"}
curl localhost:3001/api/health/ready   # {"status":"ready"} when the backend (or the mock) answers
```

## Scripts

| Script               | What it does                                                      |
| -------------------- | ----------------------------------------------------------------- |
| `npm run dev`        | Development server on port 3001 (the backend's CORS default)      |
| `npm run build`      | Production build                                                  |
| `npm start`          | Serve the production build on port 3001                           |
| `npm run check`      | Prettier check and ESLint (includes module boundaries)            |
| `npm run typecheck`  | `tsc --noEmit`                                                    |
| `npm run i18n:check` | Message catalogs: missing keys, unused keys, placeholders         |
| `npm run ci`         | Everything above plus the build. Must pass before a pull request. |
| `npm run format`     | Format the repository                                             |

There are no tests, by the owner's decision (contract section 0).

## Configuration

Read only by `src/config/env.ts` (server) and `src/config/public-env.ts` (the two public values),
and validated at startup; a missing or invalid value stops the server with a clear message that
names the variable and never prints its value.

| Variable                               | Required | Default          | Notes                                                                     |
| -------------------------------------- | -------- | ---------------- | ------------------------------------------------------------------------- |
| `SITE_URL`, `NEXT_PUBLIC_SITE_URL`     | yes, no  |                  | Origin of this site. The public one must equal the other.                 |
| `API_BASE_URL`                         | yes      |                  | Backend URL including `/api/v1`. Never reaches the browser.               |
| `API_MODE`                             | no       | `live`           | `live` or `mock`. `mock` is refused in production.                        |
| `API_REQUEST_TIMEOUT_MS`               | no       | `8000`           | 500 to 60000                                                              |
| `REVALIDATE_SECRET`                    | yes      |                  | At least 32 characters. The example placeholder is refused in production. |
| `SESSION_COOKIE_NAME`                  | no       | `tadaee_session` | Placeholder until the backend's session design (branch 3)                 |
| `CDN_ORIGIN`, `NEXT_PUBLIC_CDN_ORIGIN` | no       |                  | Media CDN; used by the Content-Security-Policy                            |
| `UPLOAD_ORIGIN`                        | no       |                  | Direct-upload storage; used by the Content-Security-Policy                |
| `LOG_LEVEL`                            | no       | `info`           | `fatal`, `error`, `warn`, `info`, `debug`, `trace`, `silent`              |

## Layout

```
messages/fa/      all user-visible text (JSON, one file per namespace)
public/fonts/     self-hosted Markazi Text and Scheherazade New
styles/           Tailwind entry and tokens, shared CSS Modules (components, layouts, prose)
src/app/          routes only; no business logic
src/components/   reusable UI, knows nothing about features
src/features/     feature modules (from branch 2); each exposes only its index.ts
src/lib/          api client, errors, logger, i18n helpers, security
src/config/       env, site, post types, nav, routes (no hard-coded values elsewhere)
src/schemas/      Zod schemas, the single source of truth for shapes
docs/             decisions, API notes, text-editing guide, architecture
```

Import rules are enforced by ESLint; see
[docs/architecture/module-boundaries.md](docs/architecture/module-boundaries.md).

## Conventions

- **Branches:** `infra/`, `feat/`, `fix/`, `refactor/`, `test/`, `security/`, `docs/`, `chore/`,
  `perf/`, then a short kebab-case name. Same as the backend.
- **Commits:** Conventional Commits with a scope, for example `feat(nav): add sections dropdown`.
- **One branch, one pull request, one human approval.** Use the pull request template.
- **RTL first:** logical Tailwind properties only (`ps-*`, `me-*`, `text-start`); `left`/`right`
  classes fail the lint.
- **No hard-coded text, URLs, colors or role names.** They live in `messages`, `config` and tokens.
- **No `console.*`.** Use `src/lib/logger/server-logger.ts`.
