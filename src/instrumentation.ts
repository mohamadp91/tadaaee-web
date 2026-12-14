import type { Instrumentation } from 'next'

/**
 * Entry points are compiled for both the Node.js and Edge runtimes, and the logger uses Node APIs,
 * so everything real lives in instrumentation-node.ts and is loaded only on Node.js.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { validateConfigAtStartup } = await import('./instrumentation-node')
    validateConfigAtStartup()
  }
}

export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { reportRequestError } = await import('./instrumentation-node')
    reportRequestError(error, request, context)
  }
}
