import { assignmentStates } from '../types/api'
import type { AssignmentFormValues, AssignmentInput, PatientFormValues, PatientInput, TreatmentFormValues, TreatmentInput } from '../types/records'
import { today, validId } from './records'

export type FieldErrors<V> = Partial<Record<keyof V, string>>
export type Validation<V, T> = { errors: FieldErrors<V>; payload?: T }

function checkText(value: string, max: number, required = true) {
  const text = value.trim()
  if (!text && required) return 'Este campo es obligatorio.'
  if ([...text].length > max || text.includes('\0')) return 'Introduce hasta ' + max + ' caracteres válidos.'
}

function checkLongText(value: string, required: boolean) {
  return checkText(value, 65535, required)
    ?? (new TextEncoder().encode(value.trim()).length > 65535 ? 'El texto supera el tamaño permitido.' : undefined)
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number(value.slice(0, 4)) < 1000) return false
  const parsed = new Date(value + 'T00:00:00Z')
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().startsWith(value + 'T')
}

function decimal(value: string) {
  return value.trim().replace(',', '.')
}

function checkPrice(value: string) {
  return /^\d{1,8}(\.\d{1,2})?$/.test(decimal(value))
    ? undefined : 'Introduce un importe de 0 a 99 999 999,99 con hasta dos decimales.'
}

export function validatePatient(v: PatientFormValues): Validation<PatientFormValues, PatientInput> {
  const email = v.email.trim()
  const telefono = v.telefono.trim()
  const errors = {
    nombres: checkText(v.nombres, 100),
    apellidos: checkText(v.apellidos, 100),
    ci: checkText(v.ci, 30),
    fecha_nacimiento: validDate(v.fecha_nacimiento) && v.fecha_nacimiento <= today()
      ? undefined : 'Introduce una fecha de nacimiento válida y que no sea futura.',
    telefono: checkText(telefono, 30, false) ?? (telefono && !/^\+?[0-9 ()-]*[0-9][0-9 ()-]*$/.test(telefono)
      ? 'Introduce un teléfono válido.' : undefined),
    email: checkText(email, 254, false) ?? (email && !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)
      ? 'Introduce un correo electrónico válido.' : undefined),
    direccion: checkText(v.direccion, 255, false),
  }
  if (Object.values(errors).some(Boolean)) return { errors }
  return { errors, payload: {
    ...v, nombres: v.nombres.trim(), apellidos: v.apellidos.trim(), ci: v.ci.trim(),
    email: email || null, telefono: telefono || null, direccion: v.direccion.trim() || null,
  } }
}

export function validateTreatment(v: TreatmentFormValues): Validation<TreatmentFormValues, TreatmentInput> {
  const duration = Number(v.duracion_minutos)
  const errors = {
    nombre: checkText(v.nombre, 120),
    descripcion: checkLongText(v.descripcion, true),
    precio: checkPrice(v.precio),
    duracion_minutos: /^\d+$/.test(v.duracion_minutos) && duration >= 1 && duration <= 65535
      ? undefined : 'Introduce una duración entera entre 1 y 65535 minutos.',
    activo: v.activo === '1' || v.activo === '0' ? undefined : 'Selecciona un estado válido.',
  }
  if (Object.values(errors).some(Boolean)) return { errors }
  return { errors, payload: {
    nombre: v.nombre.trim(), descripcion: v.descripcion.trim(), precio: decimal(v.precio),
    duracion_minutos: duration, activo: v.activo === '1' ? 1 : 0,
  } }
}

export function validateAssignment(v: AssignmentFormValues): Validation<AssignmentFormValues, AssignmentInput> {
  const errors = {
    id_paciente: validId(v.id_paciente) ? undefined : 'Selecciona un paciente.',
    id_tratamiento: validId(v.id_tratamiento) ? undefined : 'Selecciona un tratamiento.',
    fecha_inicio: validDate(v.fecha_inicio) ? undefined : 'Introduce una fecha de inicio válida.',
    fecha_fin: !v.fecha_fin || (validDate(v.fecha_fin) && v.fecha_fin >= v.fecha_inicio)
      ? undefined : 'La fecha de fin no puede ser anterior al inicio.',
    estado: assignmentStates.includes(v.estado) ? undefined : 'Selecciona un estado válido.',
    observaciones: checkLongText(v.observaciones, false),
    precio_acordado: checkPrice(v.precio_acordado),
  }
  if (Object.values(errors).some(Boolean)) return { errors }
  return { errors, payload: {
    ...v, id_paciente: Number(v.id_paciente), id_tratamiento: Number(v.id_tratamiento),
    fecha_fin: v.fecha_fin || null, observaciones: v.observaciones.trim() || null,
    precio_acordado: decimal(v.precio_acordado),
  } }
}
