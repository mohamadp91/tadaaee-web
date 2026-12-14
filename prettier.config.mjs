/** Matches the backend style: 2 spaces, single quotes, no semicolons, 100 columns. */
const config = {
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
  printWidth: 100,
  tabWidth: 2,
  plugins: ['prettier-plugin-tailwindcss'],
  tailwindStylesheet: './styles/globals.css',
  tailwindFunctions: ['cn', 'clsx'],
}

export default config
