import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import PageMeta from '../layout/PageMeta'
import Alert from '../ui/Alert'
import { ButtonLink } from '../ui/Button'

export default function RecordPage({ title, description, back, action, children }: {
  title: string
  description?: string
  back?: string
  action?: ReactNode
  children: ReactNode
}) {
  const { state } = useLocation()
  const notice: unknown = state?.notice

  return (
    <div className="panel-content records-page">
      <PageMeta title={title} description={description ?? title + ' · Estrella Dental Studio'} index={false} />
      {back && <div><ButtonLink to={back} variant="quiet"><ArrowLeft size={16} aria-hidden="true" /> Volver al listado</ButtonLink></div>}
      <header className="panel-title records-heading">
        <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
        {action}
      </header>
      {typeof notice === 'string' && <Alert>{notice}</Alert>}
      {children}
    </div>
  )
}
