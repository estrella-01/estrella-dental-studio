import { useId, type SelectHTMLAttributes } from 'react'
import Field from './Field'

export default function Select({ label, hint, error, id, children, ...props }:
  SelectHTMLAttributes<HTMLSelectElement> & { label: string; hint?: string; error?: string }) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <Field id={fieldId} label={label} hint={hint} error={error}>
      <select {...props} id={fieldId} aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? fieldId + '-message' : props['aria-describedby']}>
        {children}
      </select>
    </Field>
  )
}
