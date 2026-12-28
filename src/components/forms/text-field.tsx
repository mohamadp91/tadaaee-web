import type { ComponentPropsWithRef } from 'react'

import { cn } from '@/lib/cn'
import styles from '@styles/components/field.module.css'

type TextFieldProps = Omit<ComponentPropsWithRef<'input'>, 'id'> & {
  readonly id: string
  readonly label: string
  readonly error?: string | undefined
  readonly hint?: string | undefined
  /** Emails, URLs and similar values are written left to right. */
  readonly ltr?: boolean
}

export function TextField({
  id,
  label,
  error,
  hint,
  ltr = false,
  className,
  ...input
}: TextFieldProps) {
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [error === undefined ? '' : errorId, hint === undefined ? '' : hintId]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <input
        id={id}
        className={cn(styles.input, className)}
        dir={ltr ? 'ltr' : undefined}
        aria-invalid={error === undefined ? undefined : true}
        aria-describedby={describedBy === '' ? undefined : describedBy}
        {...input}
      />
      {hint === undefined ? null : (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error === undefined ? null : (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
