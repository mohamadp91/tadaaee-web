# Module boundaries

Enforced by ESLint (`eslint-plugin-boundaries`, rule `boundaries/dependencies`) in `npm run lint`,
and by `import/no-cycle`. Source of truth: `eslint.config.mjs`. Contract section 4.3.

| From                         | May import                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------ |
| `app`                        | `app`, `features`, `components`, `lib`, `config`, `types`                                        |
| `features/A`                 | `components`, `lib`, `config`, `schemas`, `stores`, `types`, `i18n`, `assets`, and its own files |
| `components`                 | `components`, `lib`, `config`, `schemas`, `stores`, `types`, `i18n`, `assets`                    |
| `lib`                        | `lib`, `config`, `schemas`, `types`, `i18n`                                                      |
| `schemas`, `stores`, `types` | `schemas`, `config`, `types`, `lib`                                                              |
| `config`                     | `config`, `schemas`, `types`                                                                     |
| `i18n`                       | `i18n`, `config`, `lib`                                                                          |

Not allowed, which is where most mistakes happen:

- `features/A` importing the internals of `features/B`. Share through `components` or `lib`.
- `components` importing from `features`.
- `lib` importing from `features` or `components`.
- Reading `process.env` anywhere except `src/config`, `src/lib/api/transport.ts` and
  `src/instrumentation.ts`.

Other mechanical rules in the same lint run: no `console.*`, no `any`, no non-null assertions,
type-only imports, no unhandled promises, no literal user-visible text in JSX, and no physical
`left`/`right` Tailwind classes (the site is RTL-first).

Files that use `cookies()`, secrets or the backend URL start with `import 'server-only'`. Files that
touch the browser start with `'use client'`.
