import { Plus } from 'lucide-react'
import useAuth from '../../hooks/useAuth'
import { ButtonLink } from '../ui/Button'

export default function RecordCreate({ base, label }: { base: string; label: string }) {
  const { session } = useAuth()
  return session.status === 'authenticated' && session.user.rol === 'admin'
    ? <ButtonLink to={base + '/nuevo'}><Plus size={18} aria-hidden="true" /> {label}</ButtonLink>
    : null
}
