import 'server-only'

import { env } from '@/config/env'
import type { LogLevel } from '@/config/env.schema'

import { redact } from './redact'

export type LogContext = Readonly<Record<string, unknown>>

export interface Logger {
  trace(message: string, context?: LogContext): void
  debug(message: string, context?: LogContext): void
  info(message: string, context?: LogContext): void
  warn(message: string, context?: LogContext): void
  error(message: string, context?: LogContext): void
  fatal(message: string, context?: LogContext): void
  /** A logger that adds the same fields (for example a requestId) to every line. */
  child(bindings: LogContext): Logger
}

const SEVERITY: Readonly<Record<LogLevel, number>> = {
  trace: 10,
  debug: 20,
  info: 30,
  warn: 40,
  error: 50,
  fatal: 60,
  silent: 100,
}

const SERVICE = 'tadaee-web'
const MAX_CAUSE_DEPTH = 3

function serializeError(error: Error, depth = 0): Record<string, unknown> {
  const out: Record<string, unknown> = {
    ...(redact({ ...error }) as Record<string, unknown>),
    name: error.name,
    message: error.message,
  }
  if (error.stack !== undefined) out.stack = error.stack
  if (error.cause !== undefined && depth < MAX_CAUSE_DEPTH) {
    out.cause =
      error.cause instanceof Error ? serializeError(error.cause, depth + 1) : redact(error.cause)
  }
  return out
}

/** `err` is the one field with special handling: Error objects have no enumerable fields. */
function prepare(context: LogContext): Record<string, unknown> {
  const { err, ...rest } = context
  const prepared = redact(rest) as Record<string, unknown>
  if (err !== undefined) {
    prepared.err = err instanceof Error ? serializeError(err) : redact(err)
  }
  return prepared
}

function createLogger(bindings: LogContext): Logger {
  const threshold = SEVERITY[env.LOG_LEVEL]

  const write = (level: Exclude<LogLevel, 'silent'>, message: string, context?: LogContext) => {
    if (SEVERITY[level] < threshold) return
    const record = {
      ...prepare(bindings),
      ...(context === undefined ? {} : prepare(context)),
      level,
      time: new Date().toISOString(),
      service: SERVICE,
      msg: message,
    }
    // One JSON object per line on stdout, collected by the platform. No console.* in this project.
    process.stdout.write(`${JSON.stringify(record)}\n`)
  }

  return {
    trace: (message, context) => write('trace', message, context),
    debug: (message, context) => write('debug', message, context),
    info: (message, context) => write('info', message, context),
    warn: (message, context) => write('warn', message, context),
    error: (message, context) => write('error', message, context),
    fatal: (message, context) => write('fatal', message, context),
    child: (extra) => createLogger({ ...bindings, ...extra }),
  }
}

export const logger: Logger = createLogger({})

/** One id per unit of work (request, action). Sent to the backend as X-Request-Id and logged. */
export function createCorrelationId(): string {
  return crypto.randomUUID()
}
