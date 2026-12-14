import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

import { parseEnv } from './src/config/env.schema'
import { securityHeaders } from './src/lib/security/headers'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

// Validates the environment as soon as Next starts (dev, build, start) with a clear message.
const env = parseEnv(process.env)

/**
 * SVGR for Turbopack, the default bundler in Next 16. A webpack() hook is deliberately absent:
 * with Turbopack as default, a custom webpack config breaks `next build`.
 * SVGO: keep viewBox, drop fixed width/height and ids, colors come from currentColor.
 */
const svgrLoader = {
  loader: '@svgr/webpack',
  options: {
    // @svgr/webpack runs Babel with the classic JSX runtime, which needs React in scope.
    // babel: false returns SVGR's JSX untouched and Next's own compiler (automatic runtime) builds it.
    babel: false,
    jsxRuntime: 'automatic',
    svgoConfig: {
      plugins: [
        { name: 'preset-default', params: { overrides: { removeViewBox: false } } },
        'removeDimensions',
      ],
    },
  },
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders({
          isDevelopment: env.NODE_ENV === 'development',
          cdnOrigin: env.CDN_ORIGIN,
          uploadOrigin: env.UPLOAD_ORIGIN,
        }),
      },
    ]
  },
  turbopack: {
    rules: {
      '*.svg': { loaders: [svgrLoader], as: '*.js' },
    },
  },
}

export default withNextIntl(nextConfig)
