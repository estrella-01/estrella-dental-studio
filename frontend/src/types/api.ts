export type Role = 'admin' | 'invitado'

export interface User {
  id_usuario: number
  nombre: string
  email: string
  rol: Role
  activo: boolean
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginResult {
  token: string
  token_type: 'Bearer'
  expires_in: number
  user: User
}

export const assignmentStates = ['pendiente', 'en_proceso', 'completado', 'cancelado'] as const

export type AssignmentState = typeof assignmentStates[number]

export interface DashboardStats {
  pacientes: number
  tratamientos: number
  tratamientos_activos: number
  asignaciones: number
  por_estado: Record<AssignmentState, number>
}
