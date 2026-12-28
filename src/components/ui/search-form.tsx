import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import styles from '@styles/components/field.module.css'

/** A real GET form: works without JavaScript and produces a shareable URL (contract 9.1). */
export function SearchForm({
  action,
  defaultValue,
  label,
  submitLabel,
  children,
  name = 'q',
}: {
  action: string
  defaultValue?: string | undefined
  label: string
  submitLabel: string
  children?: ReactNode
  name?: string
}) {
  return (
    <form method="get" action={action} role="search" className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="sr-only">{label}</span>
          <input
            type="search"
            name={name}
            defaultValue={defaultValue}
            placeholder={label}
            autoComplete="off"
            className={`${styles.input} text-2xl sm:text-3xl`}
          />
        </label>
        <Button type="submit">{submitLabel}</Button>
      </div>
      {children}
    </form>
  )
}
