import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type To } from 'react-router-dom'
import Spinner from './Spinner'

type Variant = 'primary' | 'secondary' | 'quiet'

export function ButtonLink({ to, children, variant = 'primary' }: {
  to: To
  children: ReactNode
  variant?: Variant
}) {
  return <Link className={'button button--' + variant} to={to}>{children}</Link>
}

export default function Button({ children, variant = 'primary', loading = false, disabled, className = '', type = 'button', ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button {...props} type={type} disabled={disabled || loading} aria-busy={loading || undefined}
      className={'button button--' + variant + ' ' + className}>
      {loading && <Spinner />}
      {children}
    </button>
  )
}
