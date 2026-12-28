import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import boundaries from 'eslint-plugin-boundaries'
import i18next from 'eslint-plugin-i18next'

/**
 * Physical (left/right) Tailwind classes are forbidden: the site is RTL-first and uses logical
 * properties only (ps-*, pe-*, ms-*, me-*, start-*, end-*, text-start, text-end, border-s, border-e).
 * Contract section 7.1, rule 4.
 */
const PHYSICAL_CLASS =
  '(^|[\\s:])-?(ml|mr|pl|pr|left|right)-|(^|[\\s:])text-(left|right)([\\s]|$)|(^|[\\s:])border-(l|r)([\\s]|$|-)'
const physicalClassMessage =
  'Use logical Tailwind properties (ps/pe, ms/me, start/end, text-start/text-end, border-s/border-e), not left/right.'

const physicalClassSelectors = [
  `JSXAttribute[name.name='className'] Literal[value=/${PHYSICAL_CLASS}/]`,
  `JSXAttribute[name.name='className'] TemplateElement[value.raw=/${PHYSICAL_CLASS}/]`,
  `CallExpression[callee.name=/^(cn|clsx|twMerge)$/] Literal[value=/${PHYSICAL_CLASS}/]`,
].map((selector) => ({ selector, message: physicalClassMessage }))

const processEnvSelector = {
  selector: "MemberExpression[object.name='process'][property.name='env']",
  message:
    'Read configuration through src/config/env.ts (server) or src/config/public-env.ts (browser), not process.env.',
}

/** Architecture elements. Contract section 4.3. */
const elements = [
  { type: 'app', pattern: 'src/app/**' },
  { type: 'feature', pattern: 'src/features/*', capture: ['name'] },
  { type: 'components', pattern: 'src/components/**' },
  { type: 'lib', pattern: 'src/lib/**' },
  { type: 'config', pattern: 'src/config/**' },
  { type: 'schemas', pattern: 'src/schemas/**' },
  { type: 'stores', pattern: 'src/stores/**' },
  { type: 'types', pattern: 'src/types/**' },
  { type: 'i18n', pattern: 'src/i18n/**' },
  { type: 'assets', pattern: 'src/assets/**' },
]

export default defineConfig([
  globalIgnores(['.next/**', 'node_modules/**', 'out/**', 'next-env.d.ts', 'public/**']),
  ...nextVitals,
  ...nextTs,

  {
    files: ['**/*.{ts,tsx,mjs}'],
    settings: {
      'import/resolver': { typescript: { project: './tsconfig.json' } },
    },
    rules: {
      'no-console': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'import/no-cycle': ['error', { ignoreExternal: true }],
    },
  },

  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      // HTML only through SafeHtml (contract section 18.2), which carries the one documented exception.
      'react/no-danger': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      'no-restricted-syntax': ['error', processEnvSelector, ...physicalClassSelectors],
    },
  },

  // No client-side fetch to the backend (contract section 9.1). The file uploader and the error
  // reporter are the only browser network callers; the reporter lives in src/lib, the uploader
  // carries a reasoned eslint-disable.
  {
    files: ['src/components/**/*.{ts,tsx}', 'src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'fetch',
          message:
            'Do not call fetch from components or features. Read in Server Components, mutate with Server Actions (contract section 9.1).',
        },
      ],
    },
  },

  // The only places allowed to read process.env directly.
  {
    files: ['src/config/**', 'src/lib/api/transport.ts', 'src/instrumentation.ts'],
    rules: { 'no-restricted-syntax': ['error', ...physicalClassSelectors] },
  },

  // Module boundaries (contract section 4.3)
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      'boundaries/elements': elements,
      // Files directly in src/ (instrumentation, and later proxy.ts) are classified by file, not folder.
      'boundaries/files': [{ pattern: 'src/*.ts', category: 'root-entry' }],
      'import/resolver': { typescript: { project: './tsconfig.json' } },
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: { element: { type: 'app' } },
              allow: {
                to: {
                  element: {
                    types: ['app', 'feature', 'components', 'lib', 'config', 'types'],
                  },
                },
              },
            },
            {
              from: { element: { type: 'feature' } },
              allow: {
                to: {
                  element: {
                    types: [
                      'components',
                      'lib',
                      'config',
                      'schemas',
                      'stores',
                      'types',
                      'i18n',
                      'assets',
                    ],
                  },
                },
              },
            },
            {
              // Admin sign-out uses the auth feature's public action export.
              from: { element: { type: 'feature', captured: { name: 'admin-shell' } } },
              allow: {
                to: {
                  element: {
                    type: 'feature',
                    captured: { name: 'auth' },
                    fileInternalPath: 'index.ts',
                  },
                },
              },
            },
            {
              from: { element: { type: 'feature' } },
              allow: {
                to: {
                  element: {
                    type: 'feature',
                    captured: { name: '{{ from.element.captured.name }}' },
                  },
                },
              },
            },
            {
              from: { element: { type: 'components' } },
              allow: {
                to: {
                  element: {
                    types: [
                      'components',
                      'lib',
                      'config',
                      'schemas',
                      'stores',
                      'types',
                      'i18n',
                      'assets',
                    ],
                  },
                },
              },
            },
            {
              from: { element: { type: 'lib' } },
              allow: { to: { element: { types: ['lib', 'config', 'schemas', 'types', 'i18n'] } } },
            },
            {
              from: { element: { types: ['schemas', 'stores', 'types'] } },
              allow: { to: { element: { types: ['schemas', 'config', 'types', 'lib'] } } },
            },
            {
              from: { element: { type: 'config' } },
              allow: { to: { element: { types: ['config', 'schemas', 'types'] } } },
            },
            {
              from: { element: { type: 'i18n' } },
              allow: { to: { element: { types: ['i18n', 'config', 'lib'] } } },
            },
            // A feature's only public surface is its index.ts (contract section 4.2).
            {
              from: {
                element: {
                  types: [
                    'app',
                    'components',
                    'lib',
                    'config',
                    'schemas',
                    'stores',
                    'types',
                    'i18n',
                  ],
                },
              },
              disallow: {
                to: { element: { type: 'feature', fileInternalPath: '!index.{ts,tsx}' } },
              },
              message: 'Import a feature through its index.ts only; its other files are private.',
            },
            {
              from: { file: { categories: 'root-entry' } },
              allow: [
                { to: { element: { types: ['lib', 'config', 'types'] } } },
                { to: { file: { categories: 'root-entry' } } },
              ],
            },
          ],
        },
      ],
    },
  },

  // No literal user-visible text in JSX (contract section 6.4)
  {
    files: ['src/**/*.tsx'],
    plugins: { i18next },
    rules: {
      'i18next/no-literal-string': [
        'error',
        {
          mode: 'jsx-only',
          'jsx-attributes': { include: ['aria-label', 'alt', 'title', 'placeholder'] },
          words: { exclude: ['[0-9!-/:-@[-`{-~]+', '[A-Z_-]+', '[\\s·←→↗↓—–«»،؛؟…]+'] },
        },
      ],
    },
  },
])
