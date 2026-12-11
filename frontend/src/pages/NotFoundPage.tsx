import PageMeta from '../components/layout/PageMeta'
import { ButtonLink } from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'

export default function NotFoundPage() {
  return (
    <main id="contenido" className="utility-page" tabIndex={-1}>
      <PageMeta title="Página no encontrada" description="Esta página de Estrella Dental Studio no está disponible." index={false} />
      <Card className="utility-card">
        <EmptyState title="Página no encontrada" action={<ButtonLink to="/">Volver al inicio</ButtonLink>}>
          La dirección que abriste no corresponde a una página disponible.
        </EmptyState>
      </Card>
    </main>
  )
}
