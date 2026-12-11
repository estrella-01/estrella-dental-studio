import { ArrowUpRight, CheckCircle2, ClipboardList, Sparkles, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageMeta from '../components/layout/PageMeta'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Spinner from '../components/ui/Spinner'
import useAuth from '../hooks/useAuth'
import { getDashboard } from '../services/dashboard'
import { useRecordQuery } from '../hooks/useRecordRequest'
import { panelHome, panelLinks } from '../routes/panel'
import { assignmentStates, type AssignmentState } from '../types/api'

const stateLabels: Record<AssignmentState, string> = {
  pendiente: 'Pendientes',
  en_proceso: 'En proceso',
  completado: 'Completadas',
  cancelado: 'Canceladas',
}

const number = new Intl.NumberFormat('es-BO')

function DashboardContent({ home }: { home: string }) {
  const { result, retry } = useRecordQuery(getDashboard)
  if (result.status === 'loading') {
    return <Card><p className="loading-row" role="status"><Spinner /> Cargando estadísticas…</p></Card>
  }
  if (result.status === 'error') {
    return (
      <Card className="dashboard-error">
        <Alert tone="error">{result.message}</Alert>
        <Button variant="secondary" onClick={retry}>Reintentar</Button>
      </Card>
    )
  }
  const stats = result.data
  const metrics = [
    { title: 'Pacientes', value: stats.pacientes, Icon: UsersRound, path: 'pacientes' },
    { title: 'Tratamientos activos', value: stats.tratamientos_activos, Icon: Sparkles, path: 'tratamientos' },
    { title: 'Asignaciones', value: stats.asignaciones, Icon: ClipboardList, path: 'asignaciones' },
    { title: 'Tratamientos completados', value: stats.por_estado.completado, Icon: CheckCircle2, path: 'asignaciones' },
  ]

  return (
    <>
      {stats.pacientes + stats.tratamientos + stats.asignaciones === 0 && (
        <Alert>Todavía no hay registros para resumir.</Alert>
      )}
      <section className="metric-grid" aria-label="Indicadores">
        {metrics.map(({ title, value, Icon, path }) => (
          <Card className="metric" key={title}>
            <div className="metric__top">
              <span className="icon-tile"><Icon size={20} aria-hidden="true" /></span>
              <Link to={home + '/' + path} aria-label={'Abrir módulo para: ' + title}><ArrowUpRight size={19} aria-hidden="true" /></Link>
            </div>
            <p className="metric__number">{number.format(value)}</p>
            <h2>{title}</h2>
          </Card>
        ))}
      </section>
      <div className="dashboard-grid">
        <Card className="distribution">
          <h2>Distribución por estado</h2>
          <p>Seguimiento de las asignaciones de tratamientos.</p>
          {stats.asignaciones === 0 ? <p className="chart-empty">Aún no hay asignaciones.</p> : (
            <figure aria-label="Asignaciones por estado">
              <div className="distribution-bar" aria-hidden="true">
                {assignmentStates.map((state) => <span key={state} className={'state-' + state}
                  style={{ flexGrow: stats.por_estado[state] }} />)}
              </div>
              <ul>
                {assignmentStates.map((state) => <li key={state}>
                  <span className={'state-dot state-' + state} aria-hidden="true" />
                  <span>{stateLabels[state]}</span><strong>{number.format(stats.por_estado[state])}</strong>
                </li>)}
              </ul>
            </figure>
          )}
        </Card>
        <Card className="quick-links">
          <h2>Accesos rápidos</h2>
          <ul>
            {panelLinks.filter(({ path }) => path).map(({ icon: Icon, path, title, detail }) => (
              <li key={path}><Link to={home + '/' + path}>
                <span className="icon-tile"><Icon size={19} aria-hidden="true" /></span>
                <span><strong>{title}</strong><small>{detail}</small></span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link></li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  )
}

export default function DashboardPage() {
  const { session } = useAuth()
  if (session.status !== 'authenticated') return null
  const { user, token } = session
  const guest = user.rol === 'invitado'

  return (
    <div className="panel-content">
      <PageMeta title={guest ? 'Panel de consulta' : 'Panel administrativo'}
        description="Resumen de actividad de Estrella Dental Studio." index={false} />
      <header className="panel-title">
        <h1>{guest ? 'Panel de consulta' : 'Panel administrativo'}</h1>
        <p>{guest ? 'Consulta los indicadores y el seguimiento de los tratamientos.' : 'Revisa la actividad de tu clínica y accede a sus módulos.'}</p>
      </header>
      <DashboardContent key={token} home={panelHome(user.rol)} />
    </div>
  )
}
