import type { AssignmentState } from '../types/api'
import type { Patient } from '../types/records'

export const statusLabels: Record<AssignmentState, string> = {
  pendiente: 'Pendiente',
  en_proceso: 'En proceso',
  completado: 'Completada',
  cancelado: 'Cancelada',
}

export const today = () => new Date().toISOString().slice(0, 10)

const currency = new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' })
const date = new Intl.DateTimeFormat('es-BO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
export const collator = new Intl.Collator('es-BO', { sensitivity: 'base' })

export function displayMoney(value: string) {
  return currency.format(Number(value))
}

export function displayDate(value: string | null) {
  return value ? date.format(new Date(value.slice(0, 10) + 'T00:00:00Z')) : '—'
}

export function patientName(patient: Patient) {
  return patient.nombres + ' ' + patient.apellidos
}

export function searchText(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

export function validId(value: string) {
  return /^[1-9]\d{0,9}$/.test(value) && Number(value) <= 4294967295
}
