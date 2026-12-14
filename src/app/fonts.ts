import localFont from 'next/font/local'

/** Display face: headings, wordmark, pull quotes. Variable weight 400 to 700. */
export const displayFont = localFont({
  src: '../../public/fonts/markazi-text.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--next-font-display',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
  fallback: ['Times New Roman', 'serif'],
})

/** Text face: body copy, forms, UI. */
export const textFont = localFont({
  src: [
    { path: '../../public/fonts/scheherazade-new-400.woff2', weight: '400', style: 'normal' },
    { path: '../../public/fonts/scheherazade-new-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--next-font-text',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
  fallback: ['Times New Roman', 'serif'],
})

/** Put on <html>: defines the CSS variables that styles/globals.css maps to Tailwind tokens. */
export const fontVariables = `${displayFont.variable} ${textFont.variable}`
