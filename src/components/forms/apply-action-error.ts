import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'

import type { ActionError } from '@/lib/errors/result'

/** Puts a failed action on the form: field errors on their fields, the message in the alert. */
export function applyActionError<T extends FieldValues>(
  error: ActionError,
  form: Pick<UseFormReturn<T>, 'setError' | 'setFocus'>,
  setFormError: (message: string) => void,
): void {
  let focused = false
  for (const [field, messages] of Object.entries(error.fieldErrors ?? {})) {
    const message = messages[0]
    if (message === undefined || field.startsWith('_')) continue
    form.setError(field as Path<T>, { type: 'server', message })
    if (!focused) {
      form.setFocus(field as Path<T>)
      focused = true
    }
  }
  setFormError(error.message)
}
