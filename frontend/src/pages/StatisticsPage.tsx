import { CheckCircle2, ClipboardList, Sparkles, UsersRound } from 'lucide-react'
import PageMeta from '../components/layout/PageMeta'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Spinner from '../components/ui/Spinner'
import AssignmentCharts from '../components/statistics/AssignmentCharts'
import { useRecordQuery } from '../hooks/useRecordRequest'
import { getDashboard } from '../services/dashboard'
import type { DashboardStats } from '../types/api'

export default function StatisticsPage() {
  const { result, retry } = useRecordQuery(getDashboard)
  return (
    <div className="panel-content">
      <PageMeta title="Estadísticas" description="Indicadores y distribución de asignaciones." index={false} />
      <header className="panel-title"><h1>Estadísticas</h1><p>Indicadores de la clínica y seguimiento de las asignaciones.</p></header>
      {result.status === 'loading' && <Card><p className="loading-row" role="status"><Spinner /> Cargando estadísticas…</p></Card>}
      {result.status === 'error' && <Card className="dashboard-error">
        <Alert tone="error">{result.message}</Alert>
        <Button variant="secondary" onClick={retry}>Reintentar</Button>
      </Card>}
      {result.status === 'success' && <StatisticsContent stats={result.data} />}
    </div>
  )
}

function StatisticsContent({ stats }: { stats: DashboardStats }) {
  const indicators = [
    { label: 'Pacientes', value: stats.pacientes, Icon: UsersRound },
    { label: 'Tratamientos activos', value: stats.tratamientos_activos, Icon: Sparkles },
    { label: 'Asignaciones', value: stats.asignaciones, Icon: ClipboardList },
    { label: 'Tratamientos completados', value: stats.por_estado.completado, Icon: CheckCircle2 },
  ]

  return (
    <>
      <section aria-label="Indicadores" className="metric-grid">
        {indicators.map(({ label, value, Icon }) => <Card key={label} className="metric">
          <span className="icon-tile"><Icon size={20} aria-hidden="true" /></span>
          <p className="metric__number">{value.toLocaleString('es-BO')}</p>
          <h2>{label}</h2>
        </Card>)}
      </section>
      {stats.asignaciones > 0 ? <AssignmentCharts counts={stats.por_estado} /> : (
        <Card className="distribution"><h2>Distribución por estado</h2><p className="chart-empty">Aún no hay asignaciones para graficar.</p></Card>
      )}
    </>
  )
}
