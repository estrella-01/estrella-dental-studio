import { Bar, BarChart, Cell, LabelList, Pie, PieChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import Card from '../ui/Card'
import { assignmentStates, type AssignmentState } from '../../types/api'

const display: Record<AssignmentState, { label: string; color: string }> = {
  pendiente: { label: 'Pendientes', color: '#F3C5D5' },
  en_proceso: { label: 'En proceso', color: '#B9DFF2' },
  completado: { label: 'Completadas', color: '#344B60' },
  cancelado: { label: 'Canceladas', color: '#EAF4F9' },
}
const percentage = new Intl.NumberFormat('es-BO', { style: 'percent', maximumFractionDigits: 1 })

export default function AssignmentCharts({ counts }: { counts: Record<AssignmentState, number> }) {
  const total = assignmentStates.reduce((sum, state) => sum + counts[state], 0)
  const data = assignmentStates.map((state) => ({
    state, value: counts[state], ...display[state],
  }))

  return (
    <section className="statistics-charts" aria-label="Gráficos de asignaciones">
      <Card className="distribution">
        <h2>Distribución por estado</h2>
        <div className="statistics-plot" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <PieChart accessibilityLayer={false}>
              <Pie data={data} dataKey="value" nameKey="label" innerRadius="54%" outerRadius="78%"
                stroke="#344B60" isAnimationActive={false}>
                {data.map(({ state, color }) => <Cell key={state} fill={color} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="statistics-legend" aria-label="Cantidades y porcentajes por estado">
          {data.map(({ label, state, value }) => <li key={state}>
            <span className={'state-dot state-' + state} aria-hidden="true" />
            <span>{label}</span>
            <strong>{value.toLocaleString('es-BO')} ({percentage.format(total ? value / total : 0)})</strong>
          </li>)}
        </ul>
      </Card>
      <Card className="distribution">
        <h2>Asignaciones por estado</h2>
        <div className="statistics-plot statistics-bars" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={data} layout="vertical" margin={{ right: 36, left: 0 }} accessibilityLayer={false}>
              <XAxis type="number" allowDecimals={false} tick={{ fill: '#344B60', fontSize: 12 }} />
              <YAxis type="category" dataKey="label" width={96} tick={{ fill: '#344B60', fontSize: 12 }} />
              <Bar dataKey="value" stroke="#344B60" barSize={22} radius={[0, 5, 5, 0]} isAnimationActive={false}>
                {data.map(({ state, color }) => <Cell key={state} fill={color} />)}
                <LabelList dataKey="value" position="right" fill="#344B60" fontSize={12} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="sr-only">Las cantidades de este gráfico también se presentan en la leyenda de distribución por estado.</p>
      </Card>
    </section>
  )
}
