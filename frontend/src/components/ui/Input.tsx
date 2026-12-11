import { useId, type InputHTMLAttributes } from 'react'
import Field from './Field'

export default function Input({ label, hint, error, id, ...props }:
  InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string }) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <Field id={fieldId} label={label} hint={hint} error={error}>
      <input {...props} id={fieldId} aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? fieldId + '-message' : props['aria-describedby']} />
    </Field>
  )
}
