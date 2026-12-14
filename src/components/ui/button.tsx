import type { ComponentPropsWithoutRef } from 'react'

import { cn } from '@/lib/cn'
import styles from '@styles/components/button.module.css'

export type ButtonVariant = 'primary' | 'secondary'

/** For anything that must look like a button, including links: <Link className={buttonClassName()}>. */
export function buttonClassName(variant: ButtonVariant = 'primary', className?: string): string {
  return cn(styles.base, styles[variant], className)
}

interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  variant?: ButtonVariant
}

export function Button({ variant = 'primary', className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClassName(variant, className)} {...props} />
}
