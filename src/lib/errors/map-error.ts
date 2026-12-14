import 'server-only'

import { getTranslations } from 'next-intl/server'
import { ZodError } from 'zod'

import { isValidationKey, parseVKey } from '@/lib/i18n/validation-message'

import { ApiError } from './api-error'
import { AppError, type AppErrorKind } from './app-error'
import type { ActionError } from './result'

type ErrorsTranslator = Awaited<ReturnType<typeof getTranslations<'errors'>>>

/** One explicit branch per kind, so `npm run i18n:check` can see every key that is used. */
function appMessage(tErrors: ErrorsTranslator, kind: AppErrorKind): string {
  switch (kind) {
    case 'network':
      return tErrors('network')
    case 'timeout':
      return tErrors('timeout')
    case 'invalidResponse':
      return tErrors('invalidResponse')
    case 'unauthorized':
      return tErrors('unauthorized')
    case 'forbidden':
      return tErrors('forbidden')
    case 'notFound':
      return tErrors('notFound')
    case 'rateLimited':
      return tErrors('rateLimited')
    case 'unknown':
      return tErrors('unknown')
  }
}

async function validationFieldErrors(error: ZodError): Promise<Record<string, string[]>> {
  const tValidation = await getTranslations('validation')
  const fields: Record<string, string[]> = {}
  for (const issue of error.issues) {
    const parsed = parseVKey(issue.message)
    // A schema message that is not a validation key falls back to the generic text.
    const text =
      parsed !== null && isValidationKey(parsed.key)
        ? // Validation keys are chosen by schemas through vKey(), which i18n:check tracks separately.
          tValidation(/* i18n-dynamic */ parsed.key, parsed.params)
        : tValidation('invalid')
    ;(fields[issue.path.join('.') || '_form'] ??= []).push(text)
  }
  return fields
}

/** Turns anything thrown inside an action into the safe, localized shape the browser receives. */
export async function mapError(error: unknown): Promise<ActionError> {
  if (error instanceof ApiError) {
    const fieldErrors = error.fieldErrors()
    return {
      code: error.code,
      message: error.message,
      source: 'api',
      ...(Object.keys(fieldErrors).length > 0 ? { fieldErrors } : {}),
    }
  }

  const tErrors = await getTranslations('errors')

  if (error instanceof AppError) {
    return { code: error.kind, message: appMessage(tErrors, error.kind), source: 'app' }
  }

  if (error instanceof ZodError) {
    const tValidation = await getTranslations('validation')
    return {
      code: 'validation',
      message: tValidation('invalid'),
      source: 'app',
      fieldErrors: await validationFieldErrors(error),
    }
  }

  return { code: 'unknown', message: appMessage(tErrors, 'unknown'), source: 'app' }
}
