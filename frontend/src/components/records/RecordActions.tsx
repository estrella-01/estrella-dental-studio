import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import { useRecordMutation } from '../../hooks/useRecordRequest'
import Alert from '../ui/Alert'
import Button, { ButtonLink } from '../ui/Button'
import Modal from '../ui/Modal'

export default function RecordActions({ id, base, label, remove, conflict }: {
  id: number
  base: string
  label: string
  remove: (id: number, token: string) => Promise<unknown>
  conflict?: string
}) {
  const { session } = useAuth()
  const [open, setOpen] = useState(false)
  const mutation = useRecordMutation()
  const navigate = useNavigate()

  if (session.status !== 'authenticated' || session.user.rol !== 'admin') return null

  function close() {
    if (!mutation.pending) setOpen(false)
  }

  return (
    <div className="record-actions">
      <ButtonLink to={base + '/' + id + '/editar'} variant="secondary"><Pencil size={17} aria-hidden="true" /> Editar</ButtonLink>
      <Button className="danger-button" variant="quiet" onClick={() => {
        mutation.clearFailure()
        setOpen(true)
      }}><Trash2 size={17} aria-hidden="true" /> Eliminar</Button>
      <Modal title="Confirmar eliminación" open={open} onClose={close}>
        <p className="record-confirm-copy">Se eliminará el registro de {label}. Esta acción es permanente.</p>
        {mutation.failure && <Alert tone="error">{mutation.failure}</Alert>}
        <div className="record-actions record-actions--confirm">
          <Button variant="secondary" disabled={mutation.pending} onClick={close}>Cancelar</Button>
          <Button loading={mutation.pending} className="danger-button" onClick={() => {
            void mutation.run((token) => remove(id, token), () => navigate(base, {
              replace: true, state: { notice: 'Registro eliminado correctamente.' },
            }), conflict)
          }}>Confirmar eliminación</Button>
        </div>
      </Modal>
    </div>
  )
}
