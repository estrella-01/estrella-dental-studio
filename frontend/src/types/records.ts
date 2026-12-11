import type { AssignmentState } from './api'

export interface PatientFormValues {
  nombres: string
  apellidos: string
  ci: string
  fecha_nacimiento: string
  telefono: string
  email: string
  direccion: string
}

export interface PatientInput extends Omit<PatientFormValues, 'telefono' | 'email' | 'direccion'> {
  telefono: string | null
  email: string | null
  direccion: string | null
}

export interface Patient extends PatientInput {
  id_paciente: number
  created_at: string
}

export interface TreatmentFormValues {
  nombre: string
  descripcion: string
  precio: string
  duracion_minutos: string
  activo: '1' | '0'
}

export interface TreatmentInput extends Omit<TreatmentFormValues, 'duracion_minutos' | 'activo'> {
  duracion_minutos: number
  activo: 0 | 1
}

export interface Treatment extends TreatmentInput {
  id_tratamiento: number
  created_at: string
}

export interface AssignmentFormValues {
  id_paciente: string
  id_tratamiento: string
  fecha_inicio: string
  fecha_fin: string
  estado: AssignmentState
  observaciones: string
  precio_acordado: string
}

export interface AssignmentInput extends Omit<AssignmentFormValues, 'id_paciente' | 'id_tratamiento' | 'fecha_fin' | 'observaciones'> {
  id_paciente: number
  id_tratamiento: number
  fecha_fin: string | null
  observaciones: string | null
}

export interface Assignment extends AssignmentInput {
  id: number
}
