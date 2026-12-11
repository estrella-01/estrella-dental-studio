import useAuth from '../../hooks/useAuth'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Spinner from '../ui/Spinner'
import PageMeta from './PageMeta'

export default function SessionStatus() {
  const { session, retry, signOut } = useAuth()
  return (
    <main id="contenido" className="utility-page" tabIndex={-1}>
      <PageMeta title="Verificar sesión" description="Validación del acceso al panel." index={false} />
      <Card className="utility-card">
        <h1>Verificar sesión</h1>
        {session.status === 'unavailable' ? (
          <>
            <Alert tone="error">{session.message}</Alert>
            <Button onClick={retry}>Reintentar</Button>
            <Button variant="secondary" onClick={signOut}>Usar otra cuenta</Button>
          </>
        ) : (
          <p className="loading-row" role="status"><Spinner /> Validando tu sesión…</p>
        )}
      </Card>
    </main>
  )
}
