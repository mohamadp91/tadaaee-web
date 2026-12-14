# Editing the site's texts

Every user-visible word is in `messages/fa/*.json`. To change a text, edit the value; no code
changes. Then run `npm run i18n:check`.

## Rules

- **Keys are semantic and stay as they are.** Change the value, not the key.
- **Variables go in braces and must stay.** `{min}` and `{count}` are filled in by the code.
- **Numbers must be written `{count, number}`**, not `{count}`, so they print as Persian digits
  (۳ not 3). Example: `"حداقل {min, number} نویسه لازم است."`.
- Names of post types and their secondary names are separate keys (`postTypes.ravi.name`,
  `postTypes.ravi.secondary`); the page decides how they are shown together.
- Use Persian punctuation (« » ، ؛ ؟) and a half-space (ZWNJ) where Persian writing needs one.

## Namespaces

| File              | Used by                                                    | Variables                        |
| ----------------- | ---------------------------------------------------------- | -------------------------------- |
| `common.json`     | Site name, loading state                                   | none                             |
| `errors.json`     | Network and app errors; error and 404 pages                | none                             |
| `validation.json` | Form validation messages                                   | `{min, number}`, `{max, number}` |
| `postTypes.json`  | Names, secondary names and descriptions of the eight types | none                             |

Backend error messages are not in these files: they come from the backend, already in Persian.
Each later branch adds its namespaces (`nav`, `landing`, `list`, `post`, and the admin ones) here.

## The check

`npm run i18n:check` fails when a key used in code is missing, a key in a file is never used, a
namespace file and `src/i18n/namespaces.ts` disagree, or another language's keys or variables
differ from Persian. It is also part of `npm run ci`.
