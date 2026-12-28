import { parseEnv, type Env } from './env.schema'

let cached: Env | undefined

/**
 * Same validated configuration as env.ts, for src/proxy.ts. env.ts imports "server-only", which
 * the proxy bundle should not depend on, so the proxy reads the environment through this file.
 */
export function getProxyEnv(): Env {
  cached ??= parseEnv(process.env)
  return cached
}
