import { ChartNoAxesColumn, ClipboardList, House, Sparkles, UsersRound } from 'lucide-react'
import type { Role } from '../types/api'

export function panelHome(role: Role) {
  return role === 'admin' ? '/admin' : '/consulta'
}

export const panelLinks = [
  { path: '', title: 'Inicio', icon: House, detail: 'Resumen de actividad' },
  { path: 'estadisticas', title: 'Estadísticas', icon: ChartNoAxesColumn, detail: 'Distribución e indicadores' },
  { path: 'pacientes', title: 'Pacientes', icon: UsersRound, detail: 'Directorio de pacientes' },
  { path: 'tratamientos', title: 'Tratamientos', icon: Sparkles, detail: 'Catálogo odontológico' },
  { path: 'asignaciones', title: 'Asignaciones', icon: ClipboardList, detail: 'Seguimiento por paciente' },
]

export function loginDestination(role: Role, state: unknown) {
  const home = panelHome(role)
  const from = (state as { from?: unknown } | null)?.from
  if (typeof from !== 'string' || !from.startsWith(home + '/')) return home
  const [module, id, action, extra] = from.slice(home.length + 1).split('/')
  if (!module || !panelLinks.some(({ path }) => path === module) || extra !== undefined) return home
  if (module === 'estadisticas') return id === undefined ? from : home
  if (id === undefined || (/^[1-9]\d{0,9}$/.test(id) && action === undefined)) return from
  if (role === 'admin' && ((id === 'nuevo' && action === undefined) || (/^[1-9]\d{0,9}$/.test(id) && action === 'editar'))) return from
  return home
}
