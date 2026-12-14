/** SVG files are imported as React components through SVGR (see next.config.ts). */
declare module '*.svg' {
  import type { FC, SVGProps } from 'react'

  const Component: FC<SVGProps<SVGSVGElement>>
  export default Component
}
