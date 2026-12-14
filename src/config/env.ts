import 'server-only'

import { parseEnv } from './env.schema'

/**
 * Validated, immutable server configuration. The only reader of the server environment.
 * Importing this module fails fast with a clear message when something is missing or invalid.
 */
export const env = parseEnv(process.env)
