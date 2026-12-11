import type { ReactNode } from 'react'

export default function Field({ id, label, hint, error, children }: {
  id: string
  label: string
  hint?: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {(error || hint) && <p id={id + '-message'} className={error ? 'field__error' : undefined}>{error || hint}</p>}
    </div>
  )
}
