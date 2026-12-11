import { useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Save } from 'lucide-react'
import { useRecordMutation } from '../../hooks/useRecordRequest'
import type { FieldErrors, Validation } from '../../utils/recordValidation'
import Alert from '../ui/Alert'
import Button, { ButtonLink } from '../ui/Button'
import Card from '../ui/Card'

export interface EditorFields<V> {
  values: V
  errors: FieldErrors<V>
  set: <K extends keyof V>(field: K, value: V[K]) => void
}

export default function RecordEditor<V, T, E>({ initial, edit, base, validate, save, getId, conflict, children }: {
  initial: V
  edit: boolean
  base: string
  validate: (values: V) => Validation<V, T>
  save: (payload: T, token: string) => Promise<E>
  getId: (entity: E) => number
  conflict?: string
  children: (fields: EditorFields<V>) => ReactNode
}) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<FieldErrors<V>>({})
  const mutation = useRecordMutation()
  const navigate = useNavigate()

  function set<K extends keyof V>(field: K, value: V[K]) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const checked = validate(values)
    setErrors(checked.errors)
    if (checked.payload === undefined) {
      mutation.clearFailure()
      const first = Object.entries(checked.errors).find(([, message]) => message)?.[0]
      if (first) {
        const field = event.currentTarget.elements.namedItem(first)
        if (field instanceof HTMLElement) field.focus()
      }
      return
    }
    const payload = checked.payload
    void mutation.run((token) => save(payload, token), (entity) => {
      navigate(base + '/' + getId(entity), {
        replace: true,
        state: { notice: edit ? 'Cambios guardados.' : 'Registro creado correctamente.' },
      })
    }, conflict)
  }

  return (
    <Card className="record-editor">
      {mutation.failure && <Alert tone="error">{mutation.failure}</Alert>}
      <form onSubmit={submit} noValidate>
        <fieldset className="editor-grid" disabled={mutation.pending}>
          <legend className="sr-only">Datos del registro</legend>
          {children({ values, errors, set })}
        </fieldset>
        <div className="editor-actions">
          <Button type="submit" loading={mutation.pending}><Save size={17} aria-hidden="true" /> {edit ? 'Guardar cambios' : 'Guardar registro'}</Button>
          {mutation.pending
            ? <Button variant="secondary" disabled>Cancelar</Button>
            : <ButtonLink variant="secondary" to={base}>Cancelar</ButtonLink>}
        </div>
      </form>
    </Card>
  )
}
