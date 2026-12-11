import { useId, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { validId } from '../../utils/records'
import Field from '../ui/Field'
import Card from '../ui/Card'

export function RecordId({ children, base }: { children: (id: number) => ReactNode; base: string }) {
  const { id = '' } = useParams()
  return validId(id) ? children(Number(id)) : <Navigate to={base} replace />
}

export function DetailFields({ fields, label }: { fields: { name: string; value: ReactNode }[]; label: string }) {
  return <Card aria-label={label}>
    <h2 className="record-subtitle">{label}</h2>
    <dl className="record-fields">
      {fields.map(({ name, value }) => <div key={name}><dt>{name}</dt><dd>{value ?? '—'}</dd></div>)}
    </dl>
  </Card>
}

export function RecordTextarea({ label, error, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string }) {
  const id = useId()
  return <Field label={label} id={id} error={error}>
    <textarea {...props} id={id} aria-invalid={error ? true : undefined}
      aria-describedby={error ? id + '-message' : undefined} />
  </Field>
}
