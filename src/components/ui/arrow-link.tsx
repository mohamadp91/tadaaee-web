import Link from 'next/link'
import type { ComponentPropsWithoutRef } from 'react'

import ArrowForward from '@/assets/icons/arrow-forward.svg'
import { buttonClassName, type ButtonVariant } from '@/components/ui/button'

interface ArrowLinkProps extends Omit<ComponentPropsWithoutRef<typeof Link>, 'className'> {
  variant?: ButtonVariant
}

/** A link styled as a button with a forward arrow. The arrow flips automatically in RTL. */
export function ArrowLink({ variant = 'secondary', children, ...props }: ArrowLinkProps) {
  return (
    <Link className={buttonClassName(variant)} {...props}>
      {children}
      <ArrowForward aria-hidden="true" className="size-6 rtl:-scale-x-100" />
    </Link>
  )
}
