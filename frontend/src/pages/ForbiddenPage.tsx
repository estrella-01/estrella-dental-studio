import PageMeta from '../components/layout/PageMeta'
import EmptyState from '../components/ui/EmptyState'
import Card from '../components/ui/Card'
import { ButtonLink } from '../components/ui/Button'
import useAuth from '../hooks/useAuth'
import { panelHome } from '../routes/panel'

export default function ForbiddenPage() {
  const { session } = useAuth()
  const signedIn = session.status === 'authenticated'
  return (
    <main id="contenido" className="utility-page" tabIndex={-1}>
      <PageMeta title="Acceso restringido" description="Tu cuenta no tiene acceso a esta sección." index={false} />
      <Card className="utility-card">
        <EmptyState title="Acceso restringido" action={
          <ButtonLink to={signedIn ? panelHome(session.user.rol) : '/login'}>
            {signedIn ? 'Volver a mi panel' : 'Iniciar sesión'}
          </ButtonLink>
        }>
          Tu perfil no tiene permiso para abrir esta sección.
        </EmptyState>
      </Card>
    </main>
  )
}
