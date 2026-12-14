# Delivery plan: five milestone branches

The whole front end is delivered in five branches, the same way the backend (the `Tadaaee`
repository) is delivered. Each branch is one reviewable milestone and ends at a human review
gate: the next branch starts only after the previous one is approved and merged. Inside a branch,
work is split into small Conventional Commits in dependency order, so a reviewer can read the
branch one step at a time.

| #   | Branch                       | What it delivers                                                                                                                                                                                                                        | Backend counterpart                                   | Canvas screens (page order) |
| --- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------- |
| 1   | `infra/web-foundation`       | Project setup and CI, validated config, structured logger, error model and `safeAction`, i18n (next-intl), design tokens, fonts and SVGR, server API client for the backend envelope with a mock adapter, security headers, error pages | `infra/backend-foundation` (merged)                   | 17, 18 (error pages)        |
| 2   | `feat/public-site`           | Site shell (masthead, `NavMenu`, domain rail, footer), UI primitives, landing, type list, post page (article and poem), search, about, author, Roshna, SEO, sitemap, robots, feed                                                       | `feat/editorial-publishing` public reads (mock first) | 0 to 18, 41, 42             |
| 3   | `feat/admin-access`          | Login and OTP, session and route guards, permission matrix, admin shell and navigation, Zustand admin store, profile, users CRUD                                                                                                        | `feat/identity-and-access`                            | 19 to 22, 30, 31, 34 to 38  |
| 4   | `feat/admin-editorial`       | Posts list, post editor (Quill), post settings, media upload (presign, direct upload, confirm), media properties, site settings                                                                                                         | `infra/data-platform` (storage) and editorial API     | 23 to 27, 32, 33, 39, 40    |
| 5   | `feat/community-and-release` | Review form and rating input, admin review moderation, Roshna like, popular from ratings, accessibility, performance and security review, release checklist                                                                             | `feat/community-and-release`                          | 28, 29                      |

The page order is the order of the screens in the approved design canvas (43 screens). Screens 39
and 40 (post media properties) and 41 and 42 (navigation with the sections menu open) are assigned
by title; they are confirmed when their branch starts.

## Branch and commit naming

Identical to the backend, so both repositories read the same way.

- Branches: `infra/`, `feat/`, `fix/`, `refactor/`, `test/`, `security/`, `docs/`, `chore/`, `perf/`,
  then a short kebab-case name (`infra/web-foundation`, `fix/nav-focus-return`).
- Commits: Conventional Commits with a scope, for example `feat(nav): add sections dropdown`.
  `infra(...)` is used for project and tooling work, as in the backend.
- One branch, one pull request, one human approval. Hotfixes use `fix/` and branch from `main`.

## How the branches map to the contract

The normative scope, per branch and with exit criteria, is section 25 of
[contract-addendum.md](../contract-addendum.md); the table here is the summary.

| Branch | Contract sections                                                              |
| ------ | ------------------------------------------------------------------------------ |
| 1      | 1 to 8, 12, 16, 22 (webhook, headers), 24; the error pages                     |
| 2      | 9 to 11, 17, 19.4, 20, 21; screens 0 to 18, 41, 42                             |
| 3      | 13.1, 13.2, 13.5, 13.7 to 13.9, 14, 15; screens 19 to 22, 30, 31, 34 to 38     |
| 4      | 13.3, 13.6, 18, 19.1 to 19.3, 19.5; screens 23 to 27, 32, 33, 39, 40           |
| 5      | 13.4, reviews and Roshna like, the review of 20 to 23; screens 28, 29; release |

## Decisions the owner must make before each branch

The contract (section 1) forbids guessing these. Branch 1 used the defaults marked here, and each
one is a configuration value or a single file, so changing it later is cheap.

| Branch | Decision needed                                                  | Branch 1 default                            |
| ------ | ---------------------------------------------------------------- | ------------------------------------------- |
| 1      | TypeScript and ESLint versions                                   | TypeScript 6.0.x and ESLint 9 (tool limits) |
| 1      | Development port of the front end                                | 3001 (the backend CORS default)             |
| 1      | Content-Security-Policy strategy                                 | Static, for performance (owner's choice)    |
| 1      | Package and repository name                                      | `tadaee-web`                                |
| 2      | List pagination: page numbers (contract) or cursor (backend)     | Not decided; see decisions log              |
| 2      | Quote of the week and hero defaults: where they come from        | Not assumed                                 |
| 3      | How the session reaches the backend (forwarded cookie or bearer) | Not assumed                                 |
| 3      | OTP screen behavior on rate limiting and expiry                  | Not assumed                                 |
| 4      | Editor library (Quill 2 per contract) and upload limits          | Not assumed                                 |
| 4      | Storage origin and presign flow details (ArvanCloud)             | Not assumed                                 |
| 5      | Review spam controls and Roshna like abuse limits                | Not assumed                                 |

## Rules every branch follows

- One branch, one pull request, one human approval. Nothing starts on the next branch early.
- Tests are out of scope (owner decision, contract section 0). Do not add test tooling or files.
- Every branch passes `npm run ci` before handoff: format, lint (including module boundaries),
  type check, message catalog check, and production build.
- Public pages run on the mock adapter until the backend endpoint exists, then switch to
  `API_MODE=live` with no change to components.
- The handoff report in the pull request lists files changed, decisions, checks run and their
  results, security notes, manual verification steps, and known limitations.
